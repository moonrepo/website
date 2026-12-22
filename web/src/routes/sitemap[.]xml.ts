import { createFileRoute } from '@tanstack/react-router';
import { getTags, isTagIndexed } from '@/lib/blog';
import { loadBlogPosts } from '@/lib/blogPosts';
import { CHANGELOG_REPOS, LANDING_PRODUCTS } from '@/lib/products';
import { renderSitemap } from '@/lib/sitemap';
import { productSources } from '@/lib/source';

// Replaced by `vite.config.ts`, when each content file was last committed
declare const LAST_MODIFIED: Record<string, string>;

// Pages that don't come from content
const STATIC_PAGES = [
	'/',
	...LANDING_PRODUCTS.map((product) => `/${product}`),
	...Object.keys(CHANGELOG_REPOS).map((product) => `/${product}/changelog`),
	'/blog',
	'/blog/tags',
];

// TanStack Start can generate a sitemap when prerendering, but Nitro only serves
// files that exist before the server is built, which prerendering requires
export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: async () => {
				const posts = await loadBlogPosts();
				const docs = Object.entries(productSources).flatMap(
					([product, source]) =>
						source.getPages().map((page) => ({
							path: page.url,
							lastModified: LAST_MODIFIED[`${product}/${page.path}`],
						})),
				);
				const tags = getTags(posts)
					.filter((tag) => isTagIndexed(tag.count))
					.map((tag) => tag.url);

				return new Response(
					renderSitemap([
						...[...STATIC_PAGES, ...tags].map((path) => ({ path })),
						...docs,
						...posts.map((post) => ({
							path: post.url,
							lastModified: post.date,
						})),
					]),
					{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
				);
			},
		},
	},
});
