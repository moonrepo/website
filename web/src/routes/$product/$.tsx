import { Heading } from '@moonrepo/ui/components/Heading';
import { BlueprintGrid } from '@moonrepo/ui/layout/Frame';
import { tech } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { flattenTree } from 'fumadocs-core/page-tree';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import type { TOCItemType } from 'fumadocs-core/toc';
import type { CompiledMDXProperties } from 'fumadocs-mdx';
import { Breadcrumb } from 'fumadocs-ui/layouts/docs/page/slots/breadcrumb';
import { DocsBody, DocsDescription, DocsPage } from 'fumadocs-ui/page';
import { Suspense } from 'react';
import { PageActions } from '@/components/PageActions';
import { ProductDocsLayout } from '@/components/ProductDocsLayout';
import browserCollections from '@/generated/browser';
import { readingMinutes } from '@/lib/blog';
import { excerpt, seo } from '@/lib/meta';
import { isProduct, PRODUCTS, type Product } from '@/lib/products';
import { productSources } from '@/lib/source';
import { getMdxComponents } from '@/mdxComponents';

// Renders the `docs` and `api` sections of a product, for example,
// `/moon/docs/task` and `/moon/api/TaskConfig`.
export const Route = createFileRoute('/$product/$')({
	component: Page,
	loader: async ({ params }) => {
		const data = await serverLoader({
			data: {
				product: params.product,
				slugs: params._splat?.split('/').filter(Boolean) ?? [],
			},
		});

		await clientLoaders[data.product].preload(data.path);

		return data;
	},
	head: ({ loaderData }) =>
		loaderData
			? seo({
					title: docsTitle(loaderData.title, loaderData.product),
					description: loaderData.description,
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
			throw notFound();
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

			throw notFound();
		}

		return {
			product,
			title: page.data.title,
			description:
				page.data.description ??
				excerpt(await page.data.getText('processed')) ??
				PRODUCTS[product].description,
			minutes: readingMinutes(await page.data.getText('raw')),
			path: page.path,
			url: page.url,
			pageTree: await source.serializePageTree(source.getPageTree()),
		};
	});

function docsTitle(title: string, product: Product) {
	const name = PRODUCTS[product].title;

	return title === name ? `${name} docs` : `${title} - ${name}`;
}

interface ContentProps {
	/** path of the content file, relative to `web/content` */
	file: string;
	/** estimated reading time, see `readingMinutes()` */
	minutes: number;
	url: string;
}

// The client loader resolves the page's `toc`, so it's never the compiled function
type PageContent = Omit<
	CompiledMDXProperties<{ title: string; description?: string }>,
	'toc'
> & { toc: TOCItemType[] };

function renderContent(
	{ toc, frontmatter, default: MDX }: PageContent,
	{ file, minutes, url }: ContentProps,
) {
	return (
		<DocsPage breadcrumb={{ enabled: false }} toc={toc}>
			<div className="relative isolate flex flex-col gap-4 border-b pb-6">
				<BlueprintGrid className="-inset-x-8 -top-14 -z-10" />
				<div className="flex flex-row items-center gap-4">
					<Breadcrumb />
					<span
						className={cn(tech, 'ml-auto shrink-0 text-fd-muted-foreground')}
					>
						{minutes} min read
					</span>
				</div>
				<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
					<Heading level={1}>{frontmatter.title}</Heading>
					<PageActions className="shrink-0" file={file} url={url} />
				</div>
				<DocsDescription className="mb-0">
					{frontmatter.description}
				</DocsDescription>
			</div>
			<DocsBody>
				<MDX components={getMdxComponents()} />
			</DocsBody>
		</DocsPage>
	);
}

const clientLoaders = {
	moon: browserCollections.moon.createClientLoader<ContentProps>({
		id: 'moon',
		component: renderContent,
	}),
	proto: browserCollections.proto.createClientLoader<ContentProps>({
		id: 'proto',
		component: renderContent,
	}),
	schematic: browserCollections.schematic.createClientLoader<ContentProps>({
		id: 'schematic',
		component: renderContent,
	}),
	wasm: browserCollections.wasm.createClientLoader<ContentProps>({
		id: 'wasm',
		component: renderContent,
	}),
} satisfies Record<Product, unknown>;

function Page() {
	const { minutes, product, path, pageTree, url } = useFumadocsLoader(
		Route.useLoaderData(),
	);

	return (
		<ProductDocsLayout pageTree={pageTree} product={product}>
			<Suspense>
				{clientLoaders[product].useContent(path, {
					file: `${product}/${path}`,
					minutes,
					url,
				})}
			</Suspense>
		</ProductDocsLayout>
	);
}
