import { Footer } from '@moonrepo/ui/layout/Footer';
import {
	SidebarLayout,
	type SidebarLayoutProps,
} from '@moonrepo/ui/layout/SidebarLayout';
import { footerProps } from '@/lib/site';
import { SiteHeader } from '../SiteHeader';

// Sized and colored like the docs layout (`DocsLayout` from Fumadocs), whose
// layout width is 97rem, sidebar and table of contents are 268px each, and
// page is a centered 900px column
export function BlogLayout(
	props: Omit<
		SidebarLayoutProps,
		| 'contentAsideWidth'
		| 'contentWidth'
		| 'drawerTitle'
		| 'footer'
		| 'header'
		| 'maxWidth'
		| 'sidebarClassName'
		| 'sidebarWidth'
	>,
) {
	return (
		<SidebarLayout
			blueprint
			contentAsideWidth={268}
			contentWidth={900}
			drawerTitle="Blog"
			footer={<Footer {...footerProps} />}
			hatchLabel="End of sheet"
			header={<SiteHeader />}
			maxWidth={1552}
			sidebarClassName="docs-sidebar border-solid border-fd-border bg-fd-card dark:bg-fd-card [--sidebar-top:var(--site-header-height)]"
			sidebarWidth={268}
			{...props}
		/>
	);
}

/** a content column, aligned with the docs page and the blog's title */
export const blogColumn =
	'ms-(--content-offset) w-full min-w-0 max-w-[900px] px-4 pt-10 pb-16 md:px-6 xl:px-8';
