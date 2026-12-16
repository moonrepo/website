import { describe, expect, it } from 'vitest';
import { type CrawlerHit, toSearchResults } from '../../src/lib/algolia';

const PAGE_URL = 'https://moonrepo.dev/moon/docs/task';

function createHit(hit: Partial<CrawlerHit>): CrawlerHit {
	return {
		objectID: '1',
		url: PAGE_URL,
		type: 'lvl1',
		hierarchy: { lvl0: 'moon', lvl1: 'Tasks' },
		...hit,
	};
}

const page = {
	id: '/moon/docs/task',
	type: 'page',
	url: '/moon/docs/task',
	breadcrumbs: ['moon'],
	content: 'Tasks',
};

describe('toSearchResults', () => {
	it('returns a page once when its title matches', () => {
		expect(toSearchResults([createHit({})])).toEqual([page]);
	});

	it('groups headings and text below their page', () => {
		const other = createHit({
			url: 'https://moonrepo.dev/moon/docs/project',
			hierarchy: { lvl0: 'moon', lvl1: 'Projects' },
		});

		expect(
			toSearchResults([
				createHit({
					objectID: '2',
					type: 'lvl2',
					url: `${PAGE_URL}#inputs`,
					hierarchy: { lvl0: 'moon', lvl1: 'Tasks', lvl2: 'Inputs​' },
				}),
				other,
				createHit({
					objectID: '3',
					type: 'content',
					url: `${PAGE_URL}#inputs`,
					_snippetResult: { content: { value: 'Files to\nhash' } },
				}),
			]),
		).toEqual([
			page,
			{
				id: '2',
				type: 'heading',
				url: '/moon/docs/task#inputs',
				content: 'Inputs',
			},
			{
				id: '3',
				type: 'text',
				url: '/moon/docs/task#inputs',
				content: 'Files to hash',
			},
			{
				...page,
				id: '/moon/docs/project',
				url: '/moon/docs/project',
				content: 'Projects',
			},
		]);
	});

	it('removes highlights, decodes HTML, and escapes Markdown', () => {
		const [, result] = toSearchResults([
			createHit({
				type: 'content',
				_snippetResult: {
					content: {
						value:
							'tasks.*.<span class="hl">options</span> &lt;tool&gt; &amp;lt;',
					},
				},
			}),
		]);

		expect(result.content).toBe('tasks\\.\\*\\.options \\<tool\\> \\&lt\\;');
	});

	it('skips text without a snippet', () => {
		expect(toSearchResults([createHit({ type: 'content' })])).toEqual([page]);
	});
});
