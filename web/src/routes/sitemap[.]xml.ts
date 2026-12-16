import { createFileRoute } from '@tanstack/react-router';
import { getTags } from '@/lib/blog';
import { loadBlogPosts } from '@/lib/blogPosts';
import { CHANGELOG_REPOS } from '@/lib/products';
import { renderSitemap } from '@/lib/sitemap';
import { productSources } from '@/lib/source';

// Pages that don't come from content
const STATIC_PAGES = [
	'/',
	'/moon',
	'/proto',
	'/schematic',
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
				const docs = Object.values(productSources).flatMap((source) =>
					source.getPages().map((page) => page.url),
				);
				const tags = getTags(posts).map((tag) => tag.url);

				return new Response(
					renderSitemap([
						...[...STATIC_PAGES, ...docs, ...tags].map((path) => ({ path })),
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
