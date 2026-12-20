import { renderToMarkdown } from 'fumadocs-core/server';
import type { InferPageType } from 'fumadocs-core/source';
import type { MDXComponents } from 'mdx/types';
import { type ComponentType, createElement } from 'react';
import { Callout } from '@/components/Callout';
import { Card, Cards } from '@/components/Cards';
import { renderLlmIndex } from '@/lib/llmIndex';
import {
	type blogSource,
	type ProductSource,
	productSources,
} from '@/lib/source';

type Page = InferPageType<ProductSource> | InferPageType<typeof blogSource>;

// Components that pages use without importing them, and have a Markdown form.
// Others in `mdxComponents.tsx`, like `Files`, are written as JSX.
const components: MDXComponents = { Callout, Card, Cards };

// `getText('processed')` renders the same Markdown, but doesn't accept components
async function renderPage(page: Page): Promise<string> {
	const { _exports: exports } = await page.data.load();
	const Markdown = exports._markdown;

	return typeof Markdown === 'function'
		? renderToMarkdown(
				createElement(
					Markdown as ComponentType<{ components: MDXComponents }>,
					{
						components,
					},
				),
			)
		: page.data.getText('processed');
}

export async function getLlmText(page: Page) {
	const processed = await renderPage(page);

	return `# ${page.data.title} (${page.url})

${processed}`;
}

/** The `llms.txt` index of every product, with pages linked to their Markdown. */
export async function getLlmIndex(): Promise<string> {
	const indexes = await Promise.all(
		Object.values(productSources).map((source) => renderLlmIndex(source)),
	);

	return indexes.join('\n\n');
}
