import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Heading } from '@titon/ui/components/Heading';
import { BlueprintGrid } from '@titon/ui/layout/Frame';
import { tech } from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';
import { flattenTree } from 'fumadocs-core/page-tree';
import {
	DocsBody,
	DocsPage,
	PageBreadcrumb,
} from 'fumadocs-ui/layouts/docs/page';
import { Suspense, use } from 'react';
import { PageActions } from '@/components/PageActions';
import { readingMinutes } from '@/lib/blog';
import { productClients } from '@/lib/collections';
import { breadcrumbsJsonLd } from '@/lib/jsonLd';
import { apiDescription, excerpt, seo } from '@/lib/meta';
import {
	isProduct,
	LANDING_PRODUCTS,
	PRODUCTS,
	type Product,
} from '@/lib/products';
import { type ProductSource, productSources } from '@/lib/source';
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
					description: loaderData.description,
					path: loaderData.url,
					jsonLd: breadcrumbsJsonLd(loaderData.breadcrumbs),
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

		const text = await page.data.getText('processed');
		const name = PRODUCTS[product].title;
		const isApi = slugs[0] === 'api';

		return {
			product,
			title: page.data.title,
			// Only for search engines, as the page starts with its own introduction
			description:
				page.data.description ??
				(isApi && slugs.length > 1
					? apiDescription(text, page.data.title, name)
					: excerpt(text)) ??
				(isApi
					? `API reference of every type in ${name} configuration, with their settings, defaults, and descriptions.`
					: PRODUCTS[product].description),
			breadcrumbs: getBreadcrumbs(source, product, slugs),
			minutes: readingMinutes(await page.data.getText('raw')),
			path: page.path,
			url: page.url,
		};
	});

// The product, its section, and the pages that the page is nested in
function getBreadcrumbs(
	source: ProductSource,
	product: Product,
	slugs: string[],
) {
	const { title } = PRODUCTS[product];
	const hasLanding = LANDING_PRODUCTS.includes(product);
	const breadcrumbs: { name: string; path: string }[] = [
		{ name: title, path: hasLanding ? `/${product}` : `/${product}/docs` },
	];

	for (let length = 1; length <= slugs.length; length++) {
		const page = source.getPage(slugs.slice(0, length));

		// Without a landing page, the product links to its docs already
		if (!page || (length === 1 && slugs[0] === 'docs' && !hasLanding)) {
			continue;
		}

		breadcrumbs.push({
			name:
				length > 1
					? page.data.title
					: slugs[0] === 'api'
						? 'API reference'
						: 'Documentation',
			path: page.url,
		});
	}

	return breadcrumbs;
}

function docsTitle(title: string, product: Product) {
	const name = PRODUCTS[product].title;

	if (title === 'Index') {
		return `API reference - ${name}`;
	}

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
	const { minutes, path, product, title, url } = Route.useLoaderData();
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
			</div>
			<DocsBody>
				<MDX components={getMdxComponents()} />
			</DocsBody>
		</DocsPage>
	);
}
