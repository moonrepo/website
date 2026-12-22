import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Home } from '@/components/home/Home';
import { SiteLayout } from '@/components/SiteLayout';
import { loadBlogPosts } from '@/lib/blogPosts';
import { siteJsonLd } from '@/lib/jsonLd';
import { seo } from '@/lib/meta';

export const Route = createFileRoute('/')({
	component: HomePage,
	head: () =>
		seo({
			title: 'Titon (formerly moonrepo) - Moon and Proto developer tools',
			titleOnly: true,
			description:
				'Open source, Rust-powered developer tools: Moon, a build system for monorepos, and Proto, a version manager for every language.',
			path: '/',
			jsonLd: siteJsonLd(),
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
