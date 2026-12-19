import { remarkLLMs } from 'fumadocs-core/mdx-plugins/remark-llms';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { remarkRelativeLinks } from '../../src/lib/remarkRelativeLinks';

const processor = unified()
	.use(remarkParse)
	.use(remarkRelativeLinks)
	.use(remarkLLMs, { _data: true });

/** The processed Markdown of a page, as served to agents */
async function toMarkdown(value: string) {
	const data: { markdown?: string } = {};

	await processor.run(processor.parse(value), {
		data,
		path: 'content/moon/docs/commands/docker.mdx',
		value,
	});

	return data.markdown?.trim();
}

describe('remarkRelativeLinks', () => {
	it('resolves links in the Markdown of a page', async () => {
		expect(await toMarkdown('See [run](./run.mdx#options).')).toBe(
			'See [run](/moon/docs/commands/run#options).',
		);
	});

	it('resolves links to groups and index pages', async () => {
		expect(
			await toMarkdown(
				'[`tasks`](<../(fundamentals)/task.mdx>) and [Proto](../../../proto/docs/index.mdx)',
			),
		).toBe('[`tasks`](/moon/docs/task) and [Proto](/proto/docs)');
	});

	it('resolves link definitions, and keeps titles', async () => {
		expect(
			await toMarkdown(
				'[Run][run] [it](./run.mdx "Run it")\n\n[run]: ./run.mdx',
			),
		).toBe(
			'[Run][run] [it](/moon/docs/commands/run "Run it")\n\n[run]: /moon/docs/commands/run',
		);
	});

	it("doesn't change other links, or code", async () => {
		const value =
			'[a](/moon/api) [b](https://moonrepo.dev) [c](#d)\n\n`[e](./run.mdx)`';

		expect(await toMarkdown(value)).toBe(value);
	});

	it('fails for files that do not exist', async () => {
		await expect(toMarkdown('[nope](./nope.mdx)')).rejects.toThrow(
			'Broken link',
		);
	});
});
