import type { SortedResult } from 'fumadocs-core/search';

type Level = 'lvl1' | 'lvl2' | 'lvl3' | 'lvl4' | 'lvl5' | 'lvl6';

/** a record of the Algolia crawler, created with its `docsearch()` helper */
export interface CrawlerHit {
	objectID: string;
	/** full URL, with the anchor of the closest heading */
	url: string;
	/** what matched: a page title (`lvl1`), a heading, or text below a heading */
	type: Level | 'content';
	hierarchy: { lvl0: string } & Partial<Record<Level, string | null>>;
	_snippetResult?: { content?: { value: string } };
}

const ENTITIES: Record<string, string> = {
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&#x27;': "'",
	'&amp;': '&',
};

// Text is escaped, so the only tags are Algolia's highlights, which aren't
// needed as the search dialog highlights matches itself
function toText(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&(?:lt|gt|quot|#39|#x27|amp);/g, (entity) => ENTITIES[entity])
		.replaceAll('​', '')
		.replace(/\s+/g, ' ')
		.trim();
}

// Content is rendered as Markdown, but records are text, like `tasks.*.options`
function toMarkdown(html: string): string {
	return toText(html).replace(/[!-/:-@[-`{-~]/g, '\\$&');
}

/** Converts records of the Algolia crawler to results grouped by page. */
export function toSearchResults(hits: CrawlerHit[]): SortedResult[] {
	const pages = new Map<string, SortedResult[]>();

	for (const { objectID, url, type, hierarchy, _snippetResult } of hits) {
		const { pathname, hash } = new URL(url);
		let results = pages.get(pathname);

		if (!results) {
			results = [
				{
					id: pathname,
					type: 'page',
					url: pathname,
					breadcrumbs: [toText(hierarchy.lvl0)],
					content: toMarkdown(hierarchy.lvl1 ?? pathname),
				},
			];
			pages.set(pathname, results);
		}

		// The page itself is already a result
		if (type === 'lvl1') continue;

		const content =
			type === 'content' ? _snippetResult?.content?.value : hierarchy[type];

		if (content) {
			results.push({
				id: objectID,
				type: type === 'content' ? 'text' : 'heading',
				url: pathname + hash,
				content: toMarkdown(content),
			});
		}
	}

	return [...pages.values()].flat();
}
