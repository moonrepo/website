import { createFileRoute, redirect } from '@tanstack/react-router';
import type { ComponentType } from 'react';
import { MoonHome } from '@/components/moon/MoonHome';
import { ProtoHome } from '@/components/proto/ProtoHome';
import { SiteLayout } from '@/components/SiteLayout';
import { SchematicHome } from '@/components/schematic/SchematicHome';
import { seo } from '@/lib/meta';
import {
	isProduct,
	PRODUCT_THEMES,
	PRODUCTS,
	type Product,
} from '@/lib/products';

export const Route = createFileRoute('/$product/')({
	// Products without a landing page go straight to their docs
	beforeLoad: ({ params }) => {
		if (isProduct(params.product) && !LANDING_PAGES[params.product]) {
			throw redirect({ href: `/${params.product}/docs` });
		}
	},
	component: Page,
	head: ({ params: { product } }) =>
		isProduct(product)
			? seo({
					title: `${PRODUCTS[product].title} - ${PRODUCTS[product].description}`,
					description: PRODUCTS[product].description,
					...LANDING_META[product],
					path: `/${product}`,
				})
			: {},
});

// Longer than the products' descriptions, which are also shown in menus
const LANDING_META: Partial<
	Record<Product, { title: string; description: string }>
> = {
	moon: {
		title: 'Moon - Monorepo build system and task runner',
		description:
			'Moon is an open source, Rust-powered build system and task runner for monorepos in any language. Made by Titon, formerly moonrepo.',
	},
	proto: {
		title: 'Proto - Version manager for Node.js, Python, Go, and more',
		description:
			'Proto is an open source, Rust-powered version manager for every language, with one CLI and one config file. Made by Titon, formerly moonrepo.',
	},
	schematic: {
		title: 'Schematic - Layered configuration and schemas for Rust',
		description:
			'Schematic is a Rust library to load, merge, and validate layered configuration, and to generate JSON schemas and TypeScript types from the same structs.',
	},
};

const LANDING_PAGES: Partial<Record<Product, ComponentType>> = {
	moon: MoonHome,
	proto: ProtoHome,
	schematic: SchematicHome,
};

function Page() {
	const { product } = Route.useParams();
	const Landing = isProduct(product) ? LANDING_PAGES[product] : undefined;

	return (
		<SiteLayout
			theme={isProduct(product) ? PRODUCT_THEMES[product] : undefined}
		>
			{Landing && <Landing />}
		</SiteLayout>
	);
}
