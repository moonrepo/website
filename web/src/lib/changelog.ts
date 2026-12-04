import { githubReleases } from '@fumadocs/changelog/github';
import { rehypeCode } from 'fumadocs-core/mdx-plugins/rehype-code';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import type { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import {
	CHANGELOG_REPOS,
	type ChangelogRepo,
	type Product,
} from '@/lib/products';

export type ChangelogContent = Parameters<typeof toJsxRuntime>[0];

/** a serializable `ChangelogContent`, to send from the server */
export interface ChangelogNode {
	children?: ChangelogNode[];
	properties?: Record<
		string,
		boolean | number | string | (number | string)[] | null | undefined
	>;
	tagName?: string;
	type: string;
	value?: string;
}

export interface ChangelogPage {
	entries: {
		/** release notes, rendered with the docs' MDX components on the client */
		content: ChangelogNode;
		date?: string;
		id: string;
		title: string;
		url?: string;
	}[];
	nextPage?: number;
}

const processor = unified()
	.use(remarkParse)
	.use(remarkGfm)
	.use(remarkRehype)
	.use(rehypeCode, { fallbackLanguage: 'plaintext' });

// Release notes start their sections at different levels, so shift them to
// start at `h3`, below the release's own `h2`, like the sections of a doc
function shiftHeadings(root: ChangelogContent) {
	const headings: { tagName: string }[] = [];
	const visit = (node: ChangelogContent) => {
		if (node.type === 'element' && /^h[1-6]$/.test(node.tagName)) {
			headings.push(node);
		}
		if ('children' in node) node.children.forEach(visit);
	};
	visit(root);

	const min = Math.min(...headings.map((node) => Number(node.tagName[1])));
	for (const node of headings) {
		node.tagName = `h${Math.min(6, Number(node.tagName[1]) - min + 3)}`;
	}
}

async function renderMarkdown(content: string): Promise<ChangelogNode> {
	const root = await processor.run(processor.parse(content));
	shiftHeadings(root);

	// Positions aren't needed for rendering, and would double the payload
	return JSON.parse(
		JSON.stringify(root, (key, value) =>
			key === 'position' ? undefined : value,
		),
	);
}

// Release notes are followed by cargo-dist's install and download
// instructions, which aren't relevant to a changelog
function stripReleaseBoilerplate(content: string): string {
	return content
		.replace(/^##\s+(Install|Download)\s[\s\S]*$/m, '')
		.replace(/^##\s+Release Notes\s*$/m, '')
		.trim();
}

const PER_PAGE = 20;

const DAY = 24 * 60 * 60 * 1000;

// Long enough to not retry on every request while GitHub is rate limiting
const RETRY_AFTER = 5 * 60 * 1000;

interface CacheEntry<T> {
	data?: T;
	expires: number;
	result: Promise<T>;
}

// Serves the stale data while refreshing it, or when the refresh fails.
// Failures without stale data are cached briefly.
function cached<T>(
	map: Map<string, CacheEntry<T>>,
	key: string,
	load: () => Promise<T>,
	ttl: (data: T) => number,
): Promise<T> {
	const entry = map.get(key);

	if (entry && Date.now() < entry.expires) {
		return entry.result;
	}

	const stale = entry?.data;
	const refresh = load().then(
		(data) => {
			map.set(key, {
				data,
				expires: Date.now() + ttl(data),
				result: Promise.resolve(data),
			});

			return data;
		},
		(error: unknown) => {
			const result =
				stale === undefined ? Promise.reject(error) : Promise.resolve(stale);
			result.catch(() => {});
			map.set(key, { data: stale, expires: Date.now() + RETRY_AFTER, result });

			return result;
		},
	);
	const result = stale === undefined ? refresh : Promise.resolve(stale);

	map.set(key, { data: stale, expires: Number.POSITIVE_INFINITY, result });

	return result;
}

interface Release {
	content: string;
	date?: string;
	id: string;
	title: string;
	url?: string;
}

interface Releases {
	/** Whether optional data, like dates, loaded too */
	complete: boolean;
	entries: Release[];
}

// Every release of a product, so that its pages are split from the same list,
// and don't skip or repeat releases when a new one is published
const releases = new Map<string, CacheEntry<Releases>>();

const rendered = new WeakMap<Release, Promise<ChangelogNode>>();

function renderRelease(release: Release): Promise<ChangelogNode> {
	let result = rendered.get(release);

	if (!result) {
		result = renderMarkdown(release.content);
		rendered.set(release, result);
	}

	return result;
}

/** A page of a product's releases, newest first. Server only. */
export async function loadChangelog(
	product: Product,
	page: number,
): Promise<ChangelogPage | undefined> {
	const repo = CHANGELOG_REPOS[product];

	if (!repo) {
		return;
	}

	const { entries } = await cached(
		releases,
		product,
		() => (repo.file ? readFileReleases(repo) : readGitHubReleases(repo)),
		(data) => (data.complete ? DAY : RETRY_AFTER),
	);
	const start = (page - 1) * PER_PAGE;

	return {
		entries: await Promise.all(
			entries.slice(start, start + PER_PAGE).map(async (entry) => ({
				...entry,
				content: await renderRelease(entry),
			})),
		),
		nextPage: start + PER_PAGE < entries.length ? page + 1 : undefined,
	};
}

async function readGitHubReleases({
	owner,
	repo,
}: ChangelogRepo): Promise<Releases> {
	const entries: Release[] = [];
	let page: number | undefined = 1;

	while (page) {
		const result = await githubReleases({
			owner,
			repo,
			page,
			perPage: 100,
			token: process.env.GITHUB_TOKEN,
		});

		for (const entry of result.entries) {
			entries.push({
				content: stripReleaseBoilerplate(entry.content ?? ''),
				date: entry.date.toISOString(),
				id: entry.id,
				// Releases are named by their version, like `2.6.5`, so use the tag
				title: entry.id,
				url: entry.url,
			});
		}

		page = result.nextPage;
	}

	return { complete: true, entries };
}

interface ChangelogFileEntry {
	content: string;
	version: string;
}

// A `CHANGELOG.md` with a `## <version>` section per version, newest first
async function readChangelogFile({
	owner,
	repo,
	file,
}: ChangelogRepo): Promise<ChangelogFileEntry[]> {
	const res = await fetch(
		`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${file?.path}`,
	);

	if (!res.ok) {
		throw new Error(
			`Failed to fetch ${owner}/${repo} changelog: ${res.status}`,
		);
	}

	return (await res.text())
		.split(/^## /m)
		.slice(1)
		.map((section) => {
			const [heading, ...lines] = section.split('\n');

			return { content: lines.join('\n').trim(), version: heading.trim() };
		});
}

// Publish dates of a crate's versions, as changelog files aren't dated
async function readCrateDates(crate: string): Promise<Map<string, string>> {
	const dates = new Map<string, string>();
	let query: string | null = '?per_page=100';

	while (query) {
		const res = await fetch(
			`https://crates.io/api/v1/crates/${crate}/versions${query}`,
			{ headers: { 'User-Agent': 'moonrepo-website (moonrepo.dev)' } },
		);

		if (!res.ok) {
			throw new Error(`Failed to fetch ${crate} versions: ${res.status}`);
		}

		const data: {
			meta: { next_page: string | null };
			versions: { created_at: string; num: string }[];
		} = await res.json();

		for (const version of data.versions) {
			dates.set(version.num, version.created_at);
		}

		query = data.meta.next_page;
	}

	return dates;
}

// Not every version in a changelog file was tagged
async function readTags({ owner, repo, file }: ChangelogRepo) {
	const res = await fetch(
		`https://api.github.com/repos/${owner}/${repo}/git/matching-refs/tags/${file?.tagPrefix ?? ''}`,
		process.env.GITHUB_TOKEN
			? { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } }
			: undefined,
	);

	if (!res.ok) {
		throw new Error(`Failed to fetch ${owner}/${repo} tags: ${res.status}`);
	}

	const refs: { ref: string }[] = await res.json();

	return new Set(refs.map(({ ref }) => ref.replace('refs/tags/', '')));
}

async function readFileReleases(repo: ChangelogRepo): Promise<Releases> {
	const key = `${repo.owner}/${repo.repo}`;
	const crate = repo.file?.crate ?? repo.repo;
	const [versions, dates, tagNames] = await Promise.all([
		readChangelogFile(repo),
		// Dates and tags are nice to have, so don't fail the changelog without them
		readCrateDates(crate).catch(() => undefined),
		readTags(repo).catch(() => undefined),
	]);
	const tagPrefix = repo.file?.tagPrefix ?? 'v';
	// Link to the version's tag, or its section of the changelog file when it
	// wasn't tagged, which GitHub anchors without dots, like `#0213`
	const versionUrl = (version: string) =>
		tagNames?.has(`${tagPrefix}${version}`)
			? `https://github.com/${key}/releases/tag/${tagPrefix}${version}`
			: `https://github.com/${key}/blob/HEAD/${repo.file?.path}#${version
					.toLowerCase()
					.replace(/[^\w\- ]/g, '')
					.replace(/ /g, '-')}`;

	return {
		complete: dates !== undefined && tagNames !== undefined,
		entries: versions.map((entry) => ({
			content: entry.content,
			date: dates?.get(entry.version),
			id: `v${entry.version}`,
			title: `v${entry.version}`,
			url: versionUrl(entry.version),
		})),
	};
}
