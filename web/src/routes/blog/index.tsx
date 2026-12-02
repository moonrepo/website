import { muted } from '@moonrepo/ui/layout/styles';
import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { BlogCards, BlogSidebar } from '@/components/blog';
import { BlogLayout, blogColumn } from '@/components/blog/layout';
import { loadBlogPosts } from '@/lib/blogPosts';
import { seo } from '@/lib/meta';

export const Route = createFileRoute('/blog/')({
	component: Page,
	head: () =>
		seo({
			title: 'Blog',
			description:
				'Release announcements, guides, and news from the moonrepo team.',
			path: '/blog',
		}),
	loader: () => serverLoader(),
});

const serverLoader = createServerFn({
	method: 'GET',
}).handler(async () => ({ posts: await loadBlogPosts() }));

function Page() {
	const { posts } = Route.useLoaderData();

	return (
		<BlogLayout
			sidebar={<BlogSidebar current="/blog" posts={posts} />}
			title="Blog"
		>
			<div className={blogColumn}>
				{posts.length === 0 ? (
					<p className={muted}>No posts yet.</p>
				) : (
					<BlogCards posts={posts} />
				)}
			</div>
		</BlogLayout>
	);
}
