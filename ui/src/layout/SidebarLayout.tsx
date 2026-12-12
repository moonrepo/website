import { PanelLeft } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { Drawer } from '../components/Drawer';
import { Heading } from '../components/Heading';
import { cn } from '../utils/cn';
import { BlueprintGrid, Divider, Hatch, PageFrame } from './Frame';
import { dashed } from './styles';

export interface SidebarLayoutProps {
	beforeTitle?: ReactNode;
	/** Decorate the page like a technical drawing, see `PageFrame`. */
	blueprint?: boolean;
	children: ReactNode;
	/**
	 * Width of an aside next to the content on wide screens (in px), like a
	 * table of contents, that's excluded when centering the content.
	 */
	contentAsideWidth?: number;
	/**
	 * Center the title and content in a column of this width (in px), within
	 * `maxWidth`, like Fumadocs' docs page. Children align to the column with
	 * `ms-(--content-offset)`.
	 */
	contentWidth?: number;
	drawerTitle: string;
	footer: ReactNode;
	/** Label in the hatched band above the footer. */
	hatchLabel?: string;
	header: ReactNode;
	/**
	 * Center the sidebar and content within this width (in px), while the
	 * sidebar's panel extends to the left edge, like Fumadocs' docs layout.
	 */
	maxWidth?: number;
	sidebar: ReactNode;
	/** Classes for the sidebar's panel. Set `--sidebar-top` to offset its sticky content. */
	sidebarClassName?: string;
	/** Width of the sidebar's content, in px. */
	sidebarWidth?: number;
	title: string;
	/** Shown at the end of the title row, like docs page actions. */
	titleActions?: ReactNode;
}

export function SidebarLayout({
	beforeTitle,
	blueprint,
	children,
	contentAsideWidth = 0,
	contentWidth,
	drawerTitle,
	footer,
	hatchLabel,
	header,
	maxWidth,
	sidebar,
	sidebarClassName,
	sidebarWidth = 291,
	title,
	titleActions,
}: SidebarLayoutProps) {
	return (
		<PageFrame blueprint={blueprint} full>
			{header}
			<div
				className={cn(
					'md:grid',
					maxWidth
						? 'md:grid-cols-[minmax(0,1fr)_var(--sidebar-width)_minmax(0,calc(var(--layout-width)-var(--sidebar-width)))_minmax(0,1fr)]'
						: 'md:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]',
				)}
				style={
					{
						'--content-aside-width': `${contentAsideWidth}px`,
						'--content-width': contentWidth ? `${contentWidth}px` : undefined,
						'--layout-width': maxWidth ? `${maxWidth}px` : undefined,
						'--sidebar-width': `${sidebarWidth}px`,
					} as CSSProperties
				}
			>
				<aside
					aria-label={drawerTitle}
					className={cn(
						'hidden justify-end border-r bg-paper-200/40 md:flex dark:bg-graphite-900/50',
						maxWidth && 'col-span-2',
						dashed,
						sidebarClassName,
					)}
				>
					<div className="sticky top-(--sidebar-top,0px) flex h-[calc(100dvh-var(--sidebar-top,0px))] w-(--sidebar-width) shrink-0 flex-col">
						{sidebar}
					</div>
				</aside>
				<main
					className={cn(
						'@container min-w-0',
						maxWidth && 'col-span-2',
						maxWidth &&
							contentWidth &&
							'[--content-offset:max(0px,calc((min(100cqw,var(--layout-width)-var(--sidebar-width))-var(--content-width))/2))] xl:[--content-offset:max(0px,calc((min(100cqw,var(--layout-width)-var(--sidebar-width))-var(--content-aside-width)-var(--content-width))/2))]',
					)}
				>
					<div className="relative isolate px-4 py-9 md:px-6 xl:px-8">
						{blueprint && <BlueprintGrid className="-z-10" />}
						<div
							className={cn(
								'ms-(--content-offset,0px)',
								maxWidth &&
									'max-w-[calc(var(--layout-width)-var(--sidebar-width)-4rem-var(--content-offset,0px))]',
							)}
						>
							<Drawer
								side="right"
								title={drawerTitle}
								titleClassName="px-0"
								trigger={
									<>
										<PanelLeft className="size-5" />
										Menu
									</>
								}
								triggerClassName="mb-6 flex h-9 items-center gap-2 rounded-full border border-paper-300 bg-paper-50 px-3 font-display font-semibold text-graphite-800 text-sm uppercase shadow-sm md:hidden dark:border-graphite-surface dark:bg-graphite-950 dark:text-paper-50"
							>
								{sidebar}
							</Drawer>
							{beforeTitle}
							<div
								className={cn(
									'flex flex-col gap-4 md:flex-row md:items-center md:justify-between',
									beforeTitle ? 'mt-5' : undefined,
								)}
							>
								<Heading level={1}>{title}</Heading>
								{titleActions}
							</div>
						</div>
					</div>
					<Divider />
					<div
						className={
							maxWidth
								? 'max-w-[calc(var(--layout-width)-var(--sidebar-width))]'
								: undefined
						}
					>
						{children}
					</div>
				</main>
			</div>
			<Hatch label={hatchLabel} />
			{footer}
		</PageFrame>
	);
}
