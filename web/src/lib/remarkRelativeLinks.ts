import fs from 'node:fs';
import path from 'node:path';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';

type SourceFile = Parameters<typeof replaceSource>[0];
type SourceNode = Parameters<typeof replaceSource>[1];

interface Node {
	type: string;
	url?: string;
	title?: string | null;
	/** reference name of a `definition` */
	label?: string | null;
	attributes?: { type: string; name?: string; value?: unknown }[];
	children?: Node[];
}

// Relative to the working directory, like the collection `dir`s in `collections.ts`
const CONTENT_DIR = path.resolve('content');

function isRelativeFileLink(href: string): boolean {
	return (
		(href.startsWith('./') || href.startsWith('../')) &&
		/\.mdx?(#.*)?$/.test(href)
	);
}

const BLOG_DIR = path.join(CONTENT_DIR, 'blog');

// Blog posts can override their file name with a `slug` in frontmatter,
// mirroring `slugs` in `blogSource`
function readFrontmatterSlug(filePath: string): string | undefined {
	const frontmatter = fs
		.readFileSync(filePath, 'utf8')
		.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];

	return frontmatter
		?.match(/^slug:\s*["']?(.+?)["']?\s*$/m)?.[1]
		.replace(/^\/+|\/+$/g, '');
}

// Mirrors Fumadocs page conventions: `(group)` folders and `index` files
// don't contribute to the slug, and each collection folder is its base URL.
function fileToUrl(filePath: string): string {
	if (filePath.startsWith(BLOG_DIR + path.sep)) {
		const slug = readFrontmatterSlug(filePath);

		if (slug) {
			return `/blog/${slug}`;
		}
	}

	const segments = path
		.relative(CONTENT_DIR, filePath)
		.replace(/\.mdx?$/, '')
		.split(path.sep)
		.filter((segment) => !(segment.startsWith('(') && segment.endsWith(')')));

	if (segments.at(-1) === 'index') {
		segments.pop();
	}

	return `/${segments.join('/')}`;
}

function resolveHref(href: string, sourcePath: string): string {
	const [target, hash] = href.split('#', 2);
	const targetPath = path.resolve(path.dirname(sourcePath), decodeURI(target));

	if (!fs.existsSync(targetPath)) {
		throw new Error(
			`Broken link "${href}" in ${path.relative(CONTENT_DIR, sourcePath)}, file does not exist.`,
		);
	}

	return hash ? `${fileToUrl(targetPath)}#${hash}` : fileToUrl(targetPath);
}

// The Markdown of a page, for `llms.txt` and the MCP server, is built from its
// authored source instead of the tree, so links have to be replaced there too
function replaceLinkSource(node: Node, file: SourceFile) {
	const source = node as SourceNode;
	const target = node.title
		? `${node.url} ${JSON.stringify(node.title)}`
		: node.url;

	replaceSource(
		file,
		source,
		node.type === 'definition'
			? `[${node.label}]: ${target}`
			: (s) => `[${s.inner(source)}](${target})`,
	);
}

function visit(node: Node, sourcePath: string, file: SourceFile) {
	if ((node.type === 'link' || node.type === 'definition') && node.url) {
		if (isRelativeFileLink(node.url)) {
			node.url = resolveHref(node.url, sourcePath);
			replaceLinkSource(node, file);
		}
	} else if (node.attributes) {
		for (const attr of node.attributes) {
			if (
				attr.type === 'mdxJsxAttribute' &&
				attr.name === 'href' &&
				typeof attr.value === 'string' &&
				isRelativeFileLink(attr.value)
			) {
				attr.value = resolveHref(attr.value, sourcePath);
			}
		}
	}

	node.children?.forEach((child) => {
		visit(child, sourcePath, file);
	});
}

/**
 * Resolves relative file links, like `[Task](./task.mdx)`, into page URLs
 * at compile time. This is the build-time equivalent of Fumadocs'
 * `createRelativeLink`, which is server component only.
 */
export function remarkRelativeLinks() {
	return (tree: Node, file: SourceFile) => {
		if (file.path) {
			visit(tree, file.path, file);
		}
	};
}
