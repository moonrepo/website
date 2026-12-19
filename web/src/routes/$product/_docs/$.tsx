import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Heading } from '@titon/ui/components/Heading';
import { BlueprintGrid } from '@titon/ui/layout/Frame';
import { tech } from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';
import { flattenTree } from 'fumadocs-core/page-tree';
import {
	DocsBody,
	DocsDescription,
	DocsPage,
	PageBreadcrumb,
} from 'fumadocs-ui/layouts/docs/page';
import { Suspense, use } from 'react';
import { PageActions } from '@/components/PageActions';
import { readingMinutes } from '@/lib/blog';
import { productClients } from '@/lib/collections';
import { excerpt, seo } from '@/lib/meta';
import { isProduct, PRODUCTS, type Product } from '@/lib/products';
import { productSources } from '@/lib/source';
import { getMdxComponents } from '@/mdxComponents';

// Renders the `docs` and `api` sections of a product, for example,
// `/moon/docs/task` and `/moon/api/TaskConfig`.
export const Route = createFileRoute('/$product/_docs/$')({
	component: Page,
	loader: async ({ params }) => {
		const data = await serverLoader({
			data: {
				product: params.product,
				slugs: params._splat?.split('/').filter(Boolean) ?? [],
			},
		});

		await productClients[data.product].getPage(data.path)?.preload();

		return data;
	},
	head: ({ loaderData }) =>
		loaderData
			? seo({
					title: docsTitle(loaderData.title, loaderData.product),
					description: loaderData.description ?? loaderData.excerpt,
					path: loaderData.url,
				})
			: {},
});

const serverLoader = createServerFn({
	method: 'GET',
})
	.validator((data: { product: string; slugs: string[] }) => data)
	.handler(async ({ data: { product, slugs } }) => {
		if (!isProduct(product)) {
			throw notFound({ routeId: '/$product' });
		}

		const source = productSources[product];
		const page = source.getPage(slugs);

		if (!page) {
			// Folders without an index page, like `/moon/api`,
			// send to the first page within the folder
			const prefix = `/${[product, ...slugs].join('/')}/`;
			const firstPage = flattenTree(source.getPageTree().children).find(
				(item) => item.url.startsWith(prefix),
			);

			if (firstPage) {
				throw redirect({ href: firstPage.url });
			}

			throw notFound({ routeId: '/$product' });
		}

		return {
			product,
			title: page.data.title,
			description: page.data.description,
			// Only for search engines, when the page has no description
			excerpt:
				excerpt(await page.data.getText('processed')) ??
				PRODUCTS[product].description,
			minutes: readingMinutes(await page.data.getText('raw')),
			path: page.path,
			url: page.url,
		};
	});

function docsTitle(title: string, product: Product) {
	const name = PRODUCTS[product].title;

	return title === name ? `${name} docs` : `${title} - ${name}`;
}

function Page() {
	return (
		<Suspense>
			<Content />
		</Suspense>
	);
}

function Content() {
	const { description, minutes, path, product, title, url } =
		Route.useLoaderData();
	const page = productClients[product].getPage(path);

	if (!page) {
		throw new Error(`Unknown page ${product}/${path}`);
	}

	const { toc } = use(page.load());
	const MDX = page.body;

	return (
		<DocsPage breadcrumb={{ enabled: false }} toc={toc}>
			<div className="relative isolate flex flex-col gap-4 border-b pb-6">
				<BlueprintGrid className="-inset-x-8 -top-14 -z-10" />
				<div className="flex flex-row items-center gap-4">
					<PageBreadcrumb />
					<span
						className={cn(tech, 'ml-auto shrink-0 text-fd-muted-foreground')}
					>
						{minutes} min read
					</span>
				</div>
				<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
					<Heading level={1}>{title}</Heading>
					<PageActions
						className="shrink-0"
						file={`${product}/${path}`}
						url={url}
					/>
				</div>
				<DocsDescription className="mb-0">{description}</DocsDescription>
			</div>
			<DocsBody>
				<MDX components={getMdxComponents()} />
			</DocsBody>
		</DocsPage>
	);
}
