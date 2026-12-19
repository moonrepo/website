import type { Folder } from 'fumadocs-core/page-tree';
import { type LoaderOutput, llms } from 'fumadocs-core/source';

// A page next to a folder with the same name, like `docker.mdx` and `docker/`,
// isn't the folder's index, so Fumadocs leaves it out of the page tree
function getFolderPage(source: LoaderOutput, folder: Folder) {
	if (folder.index || !folder.$ref) return;

	const path = `${folder.$ref.folder}.mdx`;

	return source.getPages().find((page) => page.path === path);
}

/** The `llms.txt` index of a product, with pages linked to their Markdown. */
export function renderLlmIndex(source: LoaderOutput): string {
	return llms(source, {
		renderName: (node) => {
			const name = typeof node.name === 'string' ? node.name : '';
			const page = node.type === 'folder' && getFolderPage(source, node);

			return page ? `[${name}](${page.url}.mdx)` : name;
		},
		// A page's Markdown is served at its URL with `.mdx`, see `start.ts`.
		// External links, like those to docs.rs, aren't pages and are kept.
		renderUrl: (item) =>
			source.getNodePage(item) ? `${item.url}.mdx` : item.url,
	}).index();
}
