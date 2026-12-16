import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import {
	accent,
	caps,
	cardTitle,
	dashed,
	heading,
	muted,
	tech,
} from '@moonrepo/ui/layout/styles';
import { Image } from 'fumadocs-core/framework';
import Link from 'fumadocs-core/link';
import type { TOCItemType } from 'fumadocs-core/toc';
import {
	TOCProvider,
	TOCScrollArea,
	useTOCItems,
} from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	CornerLeftUpIcon,
	FileTextIcon,
	NewspaperIcon,
	TagsIcon,
	TextIcon,
} from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { siGithub, siRss } from 'simple-icons';
import type { BlogAuthor, BlogPost, BlogTag } from '../../lib/blog';
import { cn } from '../../lib/cn';
import { BLOG_FEED_PATH } from '../../lib/rss';
import { GITHUB_URL } from '../../lib/site';
import { BrandIcon } from '../BrandIcon';
import { blogColumn } from './layout';
import { BlogPanel } from './panel';

const dateFormat = new Intl.DateTimeFormat('en-US', {
	dateStyle: 'long',
	timeZone: 'UTC',
});

const chip =
	'flex h-6 items-center gap-1.5 rounded-[3px] border border-paper-500/60 px-[7px] font-display font-semibold text-caps-sm text-graphite-500 uppercase transition-colors hover:border-olive hover:text-olive dark:border-graphite-500/70 dark:text-sand-400 dark:hover:border-tangerine dark:hover:text-tangerine';

export function BlogCards({
	posts,
	className,
	...props
}: ComponentProps<'div'> & { posts: BlogPost[] }) {
	return (
		<div {...props} className={cn('space-y-[70px]', className)}>
			{posts.map((post) => (
				<BlogCard key={post.url} post={post} />
			))}
		</div>
	);
}

export function BlogCard({ post }: { post: BlogPost }) {
	return (
		<article>
			<BlogMeta post={post} />
			<Heading className="mt-1.5" level={2} size="subtitle">
				<Link className="hover:underline" href={post.url}>
					{post.title}
				</Link>
			</Heading>
			<Text className="mt-3 text-graphite-700 dark:text-sand">
				{post.description}{' '}
				<Link
					className={cn('underline underline-offset-2', accent)}
					href={post.url}
				>
					Read more
				</Link>
			</Text>
			<BlogTags className="mt-4" tags={post.tags} />
		</article>
	);
}

/** the date and reading time of a post */
export function BlogMeta({
	post,
	className,
	spread,
}: {
	post: BlogPost;
	className?: string;
	/** date on the left and reading time on the right, like docs pages */
	spread?: boolean;
}) {
	if (!post.date && !post.minutes) return;

	if (spread) {
		return (
			<div
				className={cn(
					tech,
					'flex flex-row items-center gap-4 text-graphite-700 dark:text-paper-100',
					className,
				)}
			>
				{post.date && <BlogDate date={post.date} />}
				{post.minutes ? (
					<span className="ml-auto shrink-0">{post.minutes} min read</span>
				) : null}
			</div>
		);
	}

	return (
		<p className={cn(tech, 'text-graphite-700 dark:text-paper-100', className)}>
			{post.date && <BlogDate date={post.date} />}
			{post.date && post.minutes ? ' · ' : null}
			{post.minutes ? `${post.minutes} min read` : null}
		</p>
	);
}

const sidebarItem =
	'relative flex flex-row items-start gap-2 rounded-lg p-2 text-start wrap-anywhere transition-colors [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0';

function BlogSidebarLink({
	active,
	children,
	href,
}: {
	active?: boolean;
	children: ReactNode;
	href: string;
}) {
	return (
		<Link
			className={cn(
				sidebarItem,
				active
					? 'bg-fd-primary/10 text-fd-primary'
					: 'text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-accent-foreground/80 hover:transition-none',
			)}
			data-active={active}
			href={href}
		>
			{children}
		</Link>
	);
}

/** the blog's navigation and latest posts, styled like the docs sidebar */
export function BlogSidebar({
	posts,
	current,
	limit = 5,
}: {
	posts: BlogPost[];
	/** URL of the current page */
	current?: string;
	limit?: number;
}) {
	return (
		<div className="flex h-full flex-col text-sm">
			<div className="flex p-4 pb-0 max-md:hidden">
				<Link
					className="me-auto inline-flex h-[30px] items-center gap-2.5 font-medium text-[0.9375rem]"
					href="/blog"
				>
					Blog
				</Link>
			</div>
			<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 max-md:px-0">
				<div className="flex flex-col gap-0.5">
					<BlogSidebarLink active={current === '/blog'} href="/blog">
						<NewspaperIcon />
						All posts
					</BlogSidebarLink>
					<BlogSidebarLink
						active={current?.startsWith('/blog/tags')}
						href="/blog/tags"
					>
						<TagsIcon />
						Tags
					</BlogSidebarLink>
					<p className="mt-6 mb-1 text-fd-foreground">Recent posts</p>
					{posts.slice(0, limit).map((post) => (
						<BlogSidebarLink
							active={post.url === current}
							href={post.url}
							key={post.url}
						>
							{post.icon ? (
								<span
									className="mt-0.5 size-4 shrink-0 [&>svg]:size-full"
									// biome-ignore lint/security/noDangerouslySetInnerHtml: Lucide SVG rendered on the server
									dangerouslySetInnerHTML={{ __html: post.icon }}
								/>
							) : (
								<FileTextIcon />
							)}
							<span className="line-clamp-2">{post.title}</span>
						</BlogSidebarLink>
					))}
				</div>
			</div>
			<div className="flex flex-col p-4 pt-2 max-md:px-0">
				<div className="flex items-center rounded-lg border bg-fd-secondary/50 p-0.5 text-fd-muted-foreground">
					{[
						{ href: GITHUB_URL, icon: siGithub, label: 'GitHub' },
						{ href: BLOG_FEED_PATH, icon: siRss, label: 'RSS feed' },
					].map(({ href, icon, label }) => (
						<a
							aria-label={label}
							className="inline-flex items-center justify-center rounded-md p-1.5 transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
							href={href}
							key={label}
							rel={href.startsWith('http') ? 'noreferrer noopener' : undefined}
							target={href.startsWith('http') ? '_blank' : undefined}
						>
							<BrandIcon className="size-4" icon={icon} />
						</a>
					))}
				</div>
			</div>
		</div>
	);
}

export interface BlogPageProps extends ComponentProps<'article'> {
	/** shows a floating panel with the table of contents */
	toc?: TOCItemType[];
}

export function BlogPage({ toc, className, ...props }: BlogPageProps) {
	const article = (
		<article
			{...props}
			className={cn(
				blogColumn,
				'flex flex-col gap-10',
				// room for the panel
				toc && 'pb-28 xl:pb-16',
				className,
			)}
		/>
	);
	if (!toc) return article;

	return (
		<TOCProvider toc={toc}>
			<div className="flex">
				<div className="min-w-0 flex-1">{article}</div>
				<BlogTOC />
			</div>
			<BlogPanel className="xl:hidden" />
		</TOCProvider>
	);
}

/** the "On this page" sidebar of docs, for wide screens */
export function BlogTOC() {
	const items = useTOCItems();
	if (items.length === 0) return;

	return (
		<div
			className="sticky top-(--site-header-height) flex h-[calc(100dvh-var(--site-header-height))] w-[268px] shrink-0 flex-col self-start pt-10 pe-4 pb-2 max-xl:hidden"
			id="nd-toc"
		>
			<h3
				className="inline-flex items-center gap-1.5 text-fd-muted-foreground text-sm"
				id="toc-title"
			>
				<TextIcon className="size-4" />
				On this page
			</h3>
			<TOCScrollArea className="ms-px">
				<TOCItems>
					{items.map((item) => (
						<TOCItem item={item} key={item.url} />
					))}
				</TOCItems>
			</TOCScrollArea>
		</div>
	);
}

/** the description, authors, and tags on top of a post */
export function BlogHeader(props: ComponentProps<'div'>) {
	return (
		<div
			{...props}
			className={cn('flex flex-col items-start gap-5', props.className)}
		/>
	);
}

export function BlogBackLink({
	children = 'Back to blog',
	...props
}: ComponentProps<typeof Link>) {
	return (
		<Link
			{...props}
			className={cn(
				caps,
				'inline-flex items-center gap-1.5 text-graphite-500 transition-colors hover:text-olive dark:text-sand dark:hover:text-tangerine',
				props.className,
			)}
		>
			<CornerLeftUpIcon className="size-4" />
			{children}
		</Link>
	);
}

export function BlogTitle(props: ComponentProps<'h1'>) {
	return <Heading level={1} {...props} />;
}

export function BlogDescription(props: ComponentProps<'p'>) {
	return (
		<Text
			variant="lead"
			{...props}
			className={cn(
				'text-graphite-700 empty:hidden dark:text-sand',
				props.className,
			)}
		/>
	);
}

export function BlogAuthors({
	authors,
	className,
	...props
}: ComponentProps<'div'> & { authors: BlogAuthor[] }) {
	if (authors.length === 0) return;

	return (
		<div
			{...props}
			className={cn('flex flex-row flex-wrap gap-x-8 gap-y-3', className)}
		>
			{authors.map((author) => {
				const content = (
					<>
						{author.image && (
							<Image
								alt=""
								className="size-9 rounded-full border border-paper-400 dark:border-graphite-500"
								height={36}
								src={author.image}
								width={36}
							/>
						)}
						<span className="flex flex-col leading-tight">
							<span className={cn('text-base', heading)}>{author.name}</span>
							{author.title && (
								<span className={cn('text-sm', muted)}>{author.title}</span>
							)}
						</span>
					</>
				);

				return author.url ? (
					<a
						className="group inline-flex items-center gap-2.5 [&:hover_span]:text-olive dark:[&:hover_span]:text-tangerine"
						href={author.url}
						key={author.name}
					>
						{content}
					</a>
				) : (
					<span className="inline-flex items-center gap-2.5" key={author.name}>
						{content}
					</span>
				);
			})}
		</div>
	);
}

export function BlogTags({
	tags,
	className,
	...props
}: ComponentProps<'ul'> & { tags: BlogTag[] }) {
	if (tags.length === 0) return;

	return (
		<ul {...props} className={cn('flex flex-wrap gap-2.5', className)}>
			{tags.map((tag) => (
				<li key={tag.slug}>
					<Link className={chip} href={tag.url}>
						{tag.name}
					</Link>
				</li>
			))}
		</ul>
	);
}

export function BlogDate({
	date,
	...props
}: Omit<ComponentProps<'time'>, 'children'> & { date: Date | string }) {
	const value = new Date(date);

	return (
		<time dateTime={value.toISOString()} {...props}>
			{dateFormat.format(value)}
		</time>
	);
}

/** adds typography styles */
export function BlogBody(props: ComponentProps<'div'>) {
	return <div {...props} className={cn('prose min-w-0', props.className)} />;
}

/** links to the newer and older posts */
export function BlogPostNav({
	newer,
	older,
	className,
	...props
}: ComponentProps<'nav'> & { newer?: BlogPost; older?: BlogPost }) {
	if (!newer && !older) return;

	return (
		<nav
			{...props}
			className={cn(
				'grid gap-8 border-t pt-8 sm:grid-cols-2',
				dashed,
				className,
			)}
		>
			{newer && (
				<PostLink post={newer}>
					<ChevronLeftIcon className="size-4" />
					Newer post
				</PostLink>
			)}
			{older && (
				<PostLink
					className="sm:col-start-2 sm:items-end sm:text-right"
					post={older}
				>
					Older post
					<ChevronRightIcon className="size-4" />
				</PostLink>
			)}
		</nav>
	);
}

function PostLink({
	post,
	className,
	children,
}: {
	post: BlogPost;
	className?: string;
	children: ReactNode;
}) {
	return (
		<Link
			className={cn('group flex flex-col gap-1.5', className)}
			href={post.url}
		>
			<span className={cn(caps, accent, 'inline-flex items-center gap-1')}>
				{children}
			</span>
			<span className={cn(cardTitle, 'group-hover:underline', heading)}>
				{post.title}
			</span>
		</Link>
	);
}

/** tags with their number of posts, see `getTags()` */
export function BlogTagCards({
	tags,
	className,
	...props
}: ComponentProps<'ul'> & { tags: (BlogTag & { count: number })[] }) {
	return (
		<ul {...props} className={cn('flex flex-wrap gap-2.5', className)}>
			{tags.map((tag) => (
				<li key={tag.slug}>
					<Link className={chip} href={tag.url}>
						{tag.name}
						<span className="text-graphite-400 dark:text-sand-500">
							{tag.count}
						</span>
					</Link>
				</li>
			))}
		</ul>
	);
}
