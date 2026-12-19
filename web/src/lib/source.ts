import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
// import * as icons from 'lucide-static';
import type { BlogAuthor } from '@/lib/blog';
import { blogCollection, productCollections } from '@/lib/collections';
import type { Product } from '@/lib/products';

function createProductSource(product: Product) {
	return loader(productCollections[product].toFumadocsSource(), {
		baseUrl: `/${product}`,
		// Every tree's root is `root` by default, and the docs layout only swaps
		// trees when the root's ID changes, so switching products wouldn't
		// update the sidebar without a unique prefix
		pageTree: { idPrefix: product },
		plugins: [lucideIconsPlugin()],
		// icon(icon) {
		// 	if (icon && icon in icons) {
		// 		// biome-ignore lint/performance/noDynamicNamespaceImportAccess: allowed
		// 		return icons[icon as keyof typeof icons];
		// 	}
		// },
	});
}

export const productSources = {
	moon: createProductSource('moon'),
	proto: createProductSource('proto'),
	schematic: createProductSource('schematic'),
	wasm: createProductSource('wasm'),
} satisfies Record<Product, unknown>;

export type ProductSource = (typeof productSources)[Product];

export const blogSource = loader(blogCollection.toFumadocsSource(), {
	baseUrl: '/blog',
	// A `slug` in frontmatter overrides the file name, so posts can keep the
	// URLs of the previous site, like `moon-v0.13.mdx` at `/blog/v0.13`
	slugs: ({ data }) => data.slug?.split('/').filter(Boolean),
});

export const blogAuthors: Record<string, BlogAuthor> = {
	milesj: {
		name: 'Miles Johnson',
		title: 'Founder',
		url: 'https://github.com/milesj',
		image: 'https://github.com/milesj.png',
	},
	jpoz: {
		name: 'James Pozdena',
		title: 'Founder',
		url: 'https://github.com/jpoz',
		image: 'https://github.com/jpoz.png',
	},
};
