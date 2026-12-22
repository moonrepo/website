import { createFileRoute, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { Heading } from '@titon/ui/components/Heading';
import { BlueprintGrid } from '@titon/ui/layout/Frame';
import { DocsDescription, DocsPage } from 'fumadocs-ui/layouts/docs/page';
import { type Components, toJsxRuntime } from 'hast-util-to-jsx-runtime';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { ChangelogTimeline } from '@/components/changelog';
import { type ChangelogContent, loadChangelog } from '@/lib/changelog';
import { unpackHast } from '@/lib/hast';
import { seo } from '@/lib/meta';
import { isProduct, PRODUCTS } from '@/lib/products';
import { getMdxComponents } from '@/mdxComponents';

// Releases of a product, paginated, like `/moon/changelog/2`.
export const Route = createFileRoute('/$product/_docs/changelog/{-$page}')({
	component: Page,
	loader: async ({ params }) => {
		const page = params.page === undefined ? 1 : Number(params.page);

		if (!Number.isInteger(page) || page < 1) {
			throw notFound({ routeId: '/$product' });
		}

		return {
			page,
			...(await serverLoader({ data: { page, product: params.product } })),
		};
	},
	head: ({ params: { page: pageParam, product } }) => {
		const title = isProduct(product) ? PRODUCTS[product].title : product;
		const page = Number(pageParam ?? 1);

		return seo({
			title:
				page > 1 ? `${title} changelog - Page ${page}` : `${title} changelog`,
			description: `Release notes for every version of ${title}.`,
			path:
				page > 1 ? `/${product}/changelog/${page}` : `/${product}/changelog`,
		});
	},
});

const serverLoader = createServerFn({
	method: 'GET',
})
	.validator((data: { page: number; product: string }) => data)
	.handler(async ({ data: { page, product } }) => {
		const changelog = isProduct(product)
			? await loadChangelog(product, page)
			: undefined;

		if (!isProduct(product) || !changelog || changelog.entries.length === 0) {
			throw notFound({ routeId: '/$product' });
		}

		return { ...changelog, product, url: changelogHref(product, page) };
	});

function changelogHref(product: string, page: number) {
	return page > 1 ? `/${product}/changelog/${page}` : `/${product}/changelog`;
}

function Page() {
	const { entries, nextPage, page, product } = Route.useLoaderData();
	const { title } = PRODUCTS[product];

	return (
		<DocsPage
			breadcrumb={{ enabled: false }}
			footer={{
				items: {
					previous:
						page > 1
							? {
									name: 'Newer releases',
									description: `Page ${page - 1}`,
									url: changelogHref(product, page - 1),
								}
							: undefined,
					next: nextPage
						? {
								name: 'Older releases',
								description: `Page ${nextPage}`,
								url: changelogHref(product, nextPage),
							}
						: undefined,
				},
			}}
		>
			<div className="relative isolate flex flex-col gap-4 border-b pb-6">
				<BlueprintGrid className="-inset-x-8 -top-14 -z-10" />
				<Heading level={1}>{title} changelog</Heading>
				<DocsDescription className="mb-0">
					Release notes for every version of {title}.
				</DocsDescription>
			</div>
			<ChangelogTimeline
				entries={entries.map(({ content, date, ...entry }) => ({
					...entry,
					date: date ? new Date(date) : undefined,
					body: toJsxRuntime(unpackHast(content) as ChangelogContent, {
						components: getMdxComponents() as Components,
						Fragment,
						jsx,
						jsxs,
					}),
				}))}
			/>
		</DocsPage>
	);
}
