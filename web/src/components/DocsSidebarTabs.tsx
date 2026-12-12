import { usePathname } from 'fumadocs-core/framework';
import type { Root } from 'fumadocs-core/page-tree';
import { SidebarTabsDropdown } from 'fumadocs-ui/components/sidebar/tabs/dropdown';
import { getLayoutTabs, type LayoutTab } from 'fumadocs-ui/layouts/shared';
import { type ReactNode, useMemo } from 'react';
import { cn } from '@/lib/cn';
import { PRODUCTS, type Product } from '@/lib/products';

// Technical-drawing touches to match the docs' blueprint layer (see
// `fumadocs.css`). The popup is portaled outside `BlueprintScope`, so colors
// use the palette directly instead of the `--blueprint-*` variables.
const TRIGGER_CLASS = 'gap-3 rounded-md';
const ITEM_CLASS = 'docs-tab gap-3 rounded-[4px]';

function withItemClass(tabs: LayoutTab[]): LayoutTab[] {
	return tabs.map((tab) => ({
		...tab,
		props: { ...tab.props, className: cn(ITEM_CLASS, tab.props?.className) },
	}));
}

// Replaces the wrapper `getLayoutTabs` puts around icons, so every icon gets
// the same size, ink color, and (on mobile) drawing plate
function tabIcon(icon: ReactNode) {
	return (
		<div className="size-full text-olive dark:text-tangerine max-md:rounded-[4px] max-md:border max-md:border-olive/40 max-md:bg-olive/5 max-md:p-1.5 dark:max-md:border-tangerine/40 dark:max-md:bg-tangerine/5 [&_svg]:size-full">
			{icon}
		</div>
	);
}

function TabsLabel({ children }: { children: ReactNode }) {
	return (
		<p className="-mb-1 font-mono text-olive text-tech uppercase dark:text-tangerine">
			{children}
		</p>
	);
}

// Renders a dropdown for switching between products, followed by a dropdown
// for switching between the current product's sections (docs, api, changelog).
export function DocsSidebarTabs({
	product,
	tree,
}: {
	product: Product;
	tree: Root;
}) {
	// Only rendered within the current product's pages, so its tab is always active
	const pathname = usePathname();
	const productTabs = useMemo(
		() =>
			Object.entries(PRODUCTS).map(
				([id, { title, description, icon: Icon }]): LayoutTab => ({
					title,
					description,
					icon: tabIcon(<Icon />),
					url: `/${id}/docs`,
					urls: new Set(id === product ? [pathname] : []),
				}),
			),
		[pathname, product],
	);

	const sectionTabs = useMemo(
		() =>
			getLayoutTabs(tree, {
				transform: (option, node) =>
					node.icon ? { ...option, icon: tabIcon(node.icon) } : option,
			}),
		[tree],
	);

	return (
		<>
			<TabsLabel>Project</TabsLabel>
			<SidebarTabsDropdown
				className={TRIGGER_CLASS}
				options={withItemClass(productTabs)}
			/>
			{sectionTabs.length > 1 && (
				<>
					<TabsLabel>Section</TabsLabel>
					<SidebarTabsDropdown
						className={TRIGGER_CLASS}
						options={withItemClass(sectionTabs)}
					/>
				</>
			)}
		</>
	);
}
