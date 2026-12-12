import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { BlogBackLink, BlogSidebar, BlogTagCards } from '@/components/blog';
import { BlogLayout, blogColumn } from '@/components/blog/layout';
import { getTags } from '@/lib/blog';
import { loadBlogPosts } from '@/lib/blogPosts';
import { seo } from '@/lib/meta';

export const Route = createFileRoute('/blog/tags/')({
	component: Page,
	head: () =>
		seo({
			title: 'Blog tags',
			description: 'Browse moonrepo blog posts by tag.',
			path: '/blog/tags',
		}),
	loader: () => serverLoader(),
});

const serverLoader = createServerFn({
	method: 'GET',
}).handler(async () => {
	const posts = await loadBlogPosts();

	return { posts, tags: getTags(posts) };
});

function Page() {
	const { posts, tags } = Route.useLoaderData();

	return (
		<BlogLayout
			beforeTitle={<BlogBackLink href="/blog" />}
			sidebar={<BlogSidebar current="/blog/tags" posts={posts} />}
			title="Tags"
		>
			<div className={blogColumn}>
				<BlogTagCards tags={tags} />
			</div>
		</BlogLayout>
	);
}
