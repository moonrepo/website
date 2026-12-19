import type { ChangelogEntry } from '@fumadocs/changelog';
import { tech } from '@titon/ui/layout/styles';
import type { Folder, Node, Root } from 'fumadocs-core/page-tree';
import { Heading } from 'fumadocs-ui/components/heading';
import { DocsBody } from 'fumadocs-ui/layouts/docs/page';
import { ScrollTextIcon } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { CHANGELOG_REPOS, type Product } from '../lib/products';

export interface ChangelogTimelineEntry extends Omit<ChangelogEntry, 'date'> {
	/** rendered content, replaces `content` */
	body?: ReactNode;
	/** when it was released, if known */
	date?: Date;
}

const monthFormat = new Intl.DateTimeFormat('en-US', {
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC',
});
const dateFormat = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC',
});

/**
 * consecutive entries grouped by their month, like `December 2026`, in order;
 * undated entries are grouped under an empty month
 */
export function groupByMonth<T>(
	entries: T[],
	getDate: (entry: T) => Date | undefined,
): [string, T[]][] {
	const months = new Map<string, T[]>();
	for (const entry of entries) {
		const date = getDate(entry);
		const month = date ? monthFormat.format(date) : '';
		const items = months.get(month);
		if (items) items.push(entry);
		else months.set(month, [entry]);
	}

	return Array.from(months);
}

export interface ChangelogTreePage {
	entries: { date?: string; id: string; title: string }[];
	/** URL of the current changelog page, like `/moon/changelog/2` */
	url: string;
}

/**
 * Adds the changelog to a product's page tree as a root folder, so that it's
 * a section like `docs` and `api`. On a changelog page, pass its releases to
 * list them in the sidebar, grouped by month.
 */
export function withChangelog(
	tree: Root,
	product: Product,
	page?: ChangelogTreePage,
): Root {
	if (!CHANGELOG_REPOS[product]) return tree;

	const url = page?.url ?? `/${product}/changelog`;
	const folder: Folder = {
		$id: 'changelog',
		type: 'folder',
		name: 'Changelog',
		description: 'Latest releases and changes',
		icon: <ScrollTextIcon />,
		root: true,
		// Matches the current page, so that the folder is active on any page
		index: { $id: 'changelog/index', type: 'page', name: 'Changelog', url },
		children: page
			? groupByMonth(page.entries, (entry) =>
					entry.date ? new Date(entry.date) : undefined,
				).flatMap(([month, items]): Node[] => [
					...(month
						? [
								{
									$id: `changelog/${month}`,
									type: 'separator',
									name: month,
								} as const,
							]
						: []),
					...items.map(
						(entry): Node => ({
							$id: `changelog/${entry.id}`,
							type: 'page',
							name: entry.title,
							url: `${url}#${entry.id}`,
						}),
					),
				])
			: [],
	};

	return {
		...tree,
		// The layout only refreshes the tree when its ID changes, which includes
		// going from a page that doesn't list releases to one that does
		$id: `${tree.$id ?? product}:${page ? url : 'docs'}`,
		children: [...tree.children, folder],
	};
}

/**
 * Releases as sections of a doc: a numbered `h2` per release, followed by its
 * notes, which are direct children of `.prose` to get the docs' styles.
 */
export function ChangelogTimeline({
	entries,
}: {
	entries: ChangelogTimelineEntry[];
}) {
	return (
		<DocsBody>
			{entries.map((entry) => (
				<Fragment key={entry.id}>
					<Heading as="h2" id={entry.id}>
						{entry.title}
					</Heading>
					<p
						className={cn(
							tech,
							'not-prose -mt-3 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-fd-muted-foreground',
						)}
					>
						{entry.date && (
							<time dateTime={entry.date.toISOString()}>
								{dateFormat.format(entry.date)}
							</time>
						)}
						{entry.url && (
							<a className="ms-auto hover:text-fd-primary" href={entry.url}>
								View on GitHub
							</a>
						)}
					</p>
					{entry.body}
				</Fragment>
			))}
		</DocsBody>
	);
}
