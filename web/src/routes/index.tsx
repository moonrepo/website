import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Home } from '@/components/home/Home';
import { SiteLayout } from '@/components/SiteLayout';
import { loadBlogPosts } from '@/lib/blogPosts';
import { seo } from '@/lib/meta';

export const Route = createFileRoute('/')({
	component: HomePage,
	head: () =>
		seo({
			description:
				'Open source, Rust-powered developer tools: moon, a build system for monorepos, and proto, a version manager for every language.',
			path: '/',
		}),
	loader: () => serverLoader(),
});

// The newest posts, for the hero announcement and "What's new"
const serverLoader = createServerFn({
	method: 'GET',
}).handler(async () => ({ posts: (await loadBlogPosts()).slice(0, 3) }));

function HomePage() {
	const { posts } = Route.useLoaderData();

	return (
		<SiteLayout>
			<Home posts={posts} />
		</SiteLayout>
	);
}
