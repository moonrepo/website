import { BlueprintScope } from '@moonrepo/ui/layout/Frame';
import { useProductTheme } from '@moonrepo/ui/theme';
import { useLocation } from '@tanstack/react-router';
import type { Root } from 'fumadocs-core/page-tree';
import { useSidebar } from 'fumadocs-ui/components/sidebar/base';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { type ReactNode, useEffect, useMemo } from 'react';
import { type ChangelogTreePage, withChangelog } from '@/components/changelog';
import { DocsSidebarTabs } from '@/components/DocsSidebarTabs';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { baseOptions } from '@/lib/layout.shared';
import { PRODUCT_THEMES, type Product } from '@/lib/products';

// The mobile drawer only closes when the pathname changes, so close it when a
// sidebar link jumps to a section of the current page, like a release
function CloseSidebarOnHashChange() {
	const { setOpen } = useSidebar();
	const hash = useLocation({ select: (location) => location.hash });

	useEffect(() => {
		if (hash) setOpen(false);
	}, [hash, setOpen]);

	return null;
}

/** The docs layout of a product, shared by its docs, api, and changelog. */
export function ProductDocsLayout({
	changelog,
	children,
	pageTree,
	product,
}: {
	/** the current changelog page, to list its releases in the sidebar */
	changelog?: ChangelogTreePage;
	children: ReactNode;
	pageTree: Root;
	product: Product;
}) {
	const tree = useMemo(
		() => withChangelog(pageTree, product, changelog),
		[changelog, pageTree, product],
	);
	const themeClass = useProductTheme(PRODUCT_THEMES[product]);
	const base = baseOptions();

	return (
		<BlueprintScope className={themeClass}>
			<SiteHeader />
			<DocsLayout
				{...base}
				// Offset the sticky sidebar and TOC below the header on desktop,
				// while Fumadocs' own sub-navigation sticks on mobile
				containerProps={{
					className: 'md:[--fd-banner-height:var(--site-header-height)]',
				}}
				nav={{ ...base.nav, title: 'Documentation' }}
				// The product and section switchers are rendered in the banner,
				// since the built-in tabs can only switch between root folders
				// of the same page tree, and each product has its own
				sidebar={{
					banner: <DocsSidebarTabs product={product} tree={tree} />,
				}}
				// The header has its own search and theme toggle, so only keep
				// the small search trigger for the mobile sub-navigation
				slots={{ searchTrigger: { full: () => null, sm: SearchTrigger } }}
				tabs={false}
				themeSwitch={{ enabled: false }}
				tree={tree}
			>
				<CloseSidebarOnHashChange />
				{children}
			</DocsLayout>
			<SiteFooter />
		</BlueprintScope>
	);
}
