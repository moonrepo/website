import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { BlogBackLink, BlogCards, BlogSidebar } from '@/components/blog';
import { BlogLayout, blogColumn } from '@/components/blog/layout';
import { getTagPosts, isTagIndexed } from '@/lib/blog';
import { loadBlogPosts } from '@/lib/blogPosts';
import { seo } from '@/lib/meta';

export const Route = createFileRoute('/blog/tags/$tag')({
	component: Page,
	loader: ({ params }) => serverLoader({ data: params.tag }),
	head: ({ loaderData, params }) =>
		seo({
			title: `Posts tagged “${loaderData?.tag.name ?? params.tag}”`,
			description: `Titon blog posts tagged “${loaderData?.tag.name ?? params.tag}”.`,
			path: loaderData?.tag.url ?? `/blog/tags/${params.tag}`,
			noindex: !isTagIndexed(loaderData?.posts.length ?? 0),
		}),
});

const serverLoader = createServerFn({
	method: 'GET',
})
	.validator((tag: string) => tag)
	.handler(async ({ data: slug }) => {
		const posts = await loadBlogPosts();
		const result = getTagPosts(posts, slug);

		if (!result) {
			throw notFound();
		}

		return { ...result, recent: posts };
	});

function Page() {
	const { posts, recent, tag } = Route.useLoaderData();

	return (
		<BlogLayout
			beforeTitle={<BlogBackLink href="/blog/tags">All tags</BlogBackLink>}
			sidebar={<BlogSidebar current="/blog/tags" posts={recent} />}
			title={`Tagged “${tag.name}”`}
		>
			<div className={blogColumn}>
				<BlogCards posts={posts} />
			</div>
		</BlogLayout>
	);
}
