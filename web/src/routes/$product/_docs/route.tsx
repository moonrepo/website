import {
	createFileRoute,
	notFound,
	Outlet,
	useMatch,
} from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { useMemo } from 'react';
import { ProductDocsLayout } from '@/components/ProductDocsLayout';
import { isProduct } from '@/lib/products';
import { productSources } from '@/lib/source';

// The layout shared by a product's docs, api, and changelog. Its page tree is
// the same on every page, so it's only loaded once per product.
export const Route = createFileRoute('/$product/_docs')({
	component: Layout,
	loader: ({ params }) => serverLoader({ data: params.product }),
	staleTime: Number.POSITIVE_INFINITY,
});

const serverLoader = createServerFn({
	method: 'GET',
})
	.validator((product: string) => product)
	.handler(async ({ data: product }) => {
		if (!isProduct(product)) {
			throw notFound({ routeId: '/$product' });
		}

		const source = productSources[product];

		return {
			product,
			pageTree: await source.serializePageTree(source.getPageTree()),
		};
	});

function Layout() {
	const { pageTree, product } = useFumadocsLoader(Route.useLoaderData());
	const page = useMatch({
		from: '/$product/_docs/changelog/{-$page}',
		select: (match) => match.loaderData,
		shouldThrow: false,
	});
	const changelog = useMemo(
		() => page && { entries: page.entries, url: page.url },
		[page],
	);

	return (
		<ProductDocsLayout
			changelog={changelog}
			pageTree={pageTree}
			product={product}
		>
			<Outlet />
		</ProductDocsLayout>
	);
}
