import { loader } from 'fumadocs-core/source';
import { describe, expect, it } from 'vitest';
import { renderLlmIndex } from '../../src/lib/llmIndex';

function page(path: string, title: string) {
	return { type: 'page' as const, path, data: { title } };
}

const source = loader(
	{
		files: [
			{
				type: 'meta',
				path: 'commands/meta.json',
				data: { title: 'Commands', pages: ['docker', 'javascript', 'run'] },
			},
			{
				type: 'meta',
				path: 'commands/docker/meta.json',
				data: { title: 'moon docker', pages: ['file'] },
			},
			page('commands/docker.mdx', 'moon docker'),
			page('commands/docker/file.mdx', 'moon docker file'),
			page('commands/javascript/index.mdx', 'JavaScript'),
			page('commands/javascript/node.mdx', 'Node.js'),
			page('commands/run.mdx', 'moon run'),
		],
	},
	{ baseUrl: '/moon' },
);

describe('renderLlmIndex', () => {
	const index = renderLlmIndex(source);

	it('links pages to their Markdown', () => {
		expect(index).toContain('- [moon run](/moon/commands/run.mdx)');
	});

	it('links folders to the page next to them', () => {
		expect(index).toContain(
			'- [moon docker](/moon/commands/docker.mdx)\n    - [moon docker file](/moon/commands/docker/file.mdx)',
		);
	});

	it("doesn't link folders without a page", () => {
		expect(index).toContain('- Commands\n');
	});

	it('lists every page once', () => {
		const urls = [...index.matchAll(/\]\((.+?)\.mdx\)/g)].map(
			(match) => match[1],
		);

		expect(urls.sort()).toEqual(
			source
				.getPages()
				.map((item) => item.url)
				.sort(),
		);
	});
});
