import type { InferPageType } from 'fumadocs-core/source';
import { renderLlmIndex } from '@/lib/llmIndex';
import {
	type blogSource,
	type ProductSource,
	productSources,
} from '@/lib/source';

export async function getLlmText(
	page: InferPageType<ProductSource> | InferPageType<typeof blogSource>,
) {
	const processed = await page.data.getText('processed');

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
