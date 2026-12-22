import { ButtonLink } from '@titon/ui/components/Button';
import { Heading } from '@titon/ui/components/Heading';
import { Text } from '@titon/ui/components/Text';
import { BlueprintGrid, Divider, Hatch } from '@titon/ui/layout/Frame';
import {
	accent,
	code,
	dashed,
	icon,
	link,
	panel,
} from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';
import {
	ArrowDown,
	ArrowRight,
	Bot,
	Braces,
	Globe,
	Layers,
	Puzzle,
	Scale,
	SquareTerminal,
	Workflow,
	Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
	siBun,
	siDeno,
	siDiscord,
	siGithub,
	siGo,
	siKotlin,
	siNodedotjs,
	siPython,
	siRust,
	siSwift,
	siZig,
} from 'simple-icons';
import { BrandIcon } from '@/components/BrandIcon';
import { BlogMeta, BlogTags } from '@/components/blog';
import { CodeBlock } from '@/components/CodeBlock';
import { MoonLogo, ProtoLogo } from '@/components/ProductLogos';
import type { BlogPost } from '@/lib/blog';
import { DISCORD_URL, GITHUB_URL } from '@/lib/site';
import { HomeHeroArt } from '../HeroArt';
import { CheckBadge } from '../ui/CheckBadge';
import { FaqBlock } from '../ui/layout/FaqBlock';
import { GridBlock } from '../ui/layout/GridBlock';
import { HeadingBlock } from '../ui/layout/HeadingBlock';
import { HorizontalCtaBlock } from '../ui/layout/HorizontalCtaBlock';
import { ShowcaseBlock } from '../ui/layout/ShowcaseBlock';

const textLink = cn(
	link,
	'inline-flex items-center gap-2 text-body-sm text-olive dark:text-tangerine',
);
const card = 'bg-paper-200 dark:bg-graphite-surface';

function Hero({ latest }: { latest?: BlogPost }) {
	return (
		<section className="relative overflow-hidden h-[780px]">
			<BlueprintGrid className="bottom-auto h-[560px]" />
			<HomeHeroArt />

			<div className="relative flex flex-col items-center px-6 pt-[88px] text-center md:pt-[96px]">
				{latest && (
					<a
						className="inline-flex max-w-full items-center gap-3 rounded-full border border-taupe bg-paper-50 py-1.5 pr-4 pl-1.5 text-body-sm text-graphite-700 transition-colors hover:border-olive dark:border-graphite-500 dark:bg-graphite-surface dark:text-sand dark:hover:border-tangerine"
						href={latest.url}
					>
						<span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 font-bold font-display text-caps-sm text-primary-fg uppercase">
							New
						</span>
						<span className="truncate">{latest.title}</span>
						<ArrowRight className="size-4 shrink-0" />
					</a>
				)}

				<Heading className="mt-7 max-w-[1000px]" level={1} size="hero">
					Developer tools for codebases that keep growing
				</Heading>

				<Text className="mt-6 max-w-[700px]" tone="muted" variant="lead">
					Titon builds open source, Rust-powered tools that manage your
					toolchains, run only what changed, and scale from one project to a
					monorepo, in any language.
				</Text>

				<div className="mt-9 flex flex-wrap justify-center gap-4 md:gap-6">
					<ButtonLink href="#tools">
						Explore the tools
						<ArrowDown className="ml-3 size-5" />
					</ButtonLink>
					<ButtonLink href={GITHUB_URL} variant="secondary">
						<BrandIcon className="mr-3 size-5" icon={siGithub} />
						View on GitHub
					</ButtonLink>
				</div>
			</div>
		</section>
	);
}

interface ToolCardProps {
	/** Classes of the bullet check badges, in the product's color. */
	badgeClass: string;
	body: string;
	bullets: string[];
	command: string;
	docsHref: string;
	eyebrow: string;
	/** Classes of the eyebrow, in the product's color. */
	eyebrowClass: string;
	href: string;
	logo: ReactNode;
	name: string;
	title: string;
}

function ToolCard({
	badgeClass,
	body,
	bullets,
	command,
	docsHref,
	eyebrow,
	eyebrowClass,
	href,
	logo,
	name,
	title,
}: ToolCardProps) {
	const wrapperClass = href === '/proto' ? 'theme-proto' : 'theme-moon';

	return (
		<div className={cn('min-w-0', wrapperClass)}>
			<div className="flex h-[125px] items-center px-6 md:px-12">{logo}</div>

			<div className={cn('border-t px-6 pt-12 pb-16 md:px-12', dashed)}>
				<Text className={eyebrowClass} tone="inherit" variant="tech">
					{eyebrow}
				</Text>
				<Heading className="mt-4" level={3} size="subtitle">
					{title}
				</Heading>
				<Text className="mt-6" tone="muted">
					{body}
				</Text>

				<ul className="mt-8 space-y-4">
					{bullets.map((bullet) => (
						<li
							className="flex gap-3 text-body-sm text-graphite-800 dark:text-paper-50"
							key={bullet}
						>
							<CheckBadge className={cn('mt-[3px]', badgeClass)} />
							<span>{bullet}</span>
						</li>
					))}
				</ul>

				<div className="mt-8">
					<CodeBlock code={command} lang="shell" />
				</div>

				<div className="mt-8 flex flex-wrap items-center gap-6">
					<ButtonLink href={href} size="sm">
						Explore {name}
						<ArrowRight className="ml-3 size-5" />
					</ButtonLink>
					<a className={textLink} href={docsHref}>
						Read the docs
					</a>
				</div>
			</div>
		</div>
	);
}

function Tools() {
	return (
		<section className="relative grid lg:grid-cols-2">
			<div
				className={cn(
					'hidden lg:absolute lg:inset-y-0 lg:left-1/2 lg:block lg:border-l',
					dashed,
				)}
			/>

			<ToolCard
				badgeClass="bg-moon-600 text-white dark:bg-moon-400 dark:text-graphite-800"
				body="A build system for monorepos in any language. It installs your tools, runs only what changed, and shares its cache with your team and CI."
				bullets={[
					'Affected detection and task caching, locally and remotely',
					'Pinned toolchains for Node.js, Go, Rust, Python, and more',
					'Task inheritance, code generation, and Docker support',
				]}
				command="moon run :build --affected"
				docsHref="/moon/docs"
				eyebrow="Build system"
				eyebrowClass="text-moon-700 dark:text-moon-300"
				href="/moon"
				logo={<MoonLogo />}
				name="Moon"
				title="Never run the same task twice"
			/>

			<div className={cn('border-t lg:border-t-0', dashed)}>
				<ToolCard
					badgeClass="bg-proto-600 text-white dark:bg-proto-400 dark:text-graphite-800"
					body="A version manager for every language. It installs any number of versions side by side, and runs the one each project pins, on every machine."
					bullets={[
						'Node.js, Bun, Deno, Python, Go, Rust, and more, built in',
						'Reads the version files you already have, like .nvmrc',
						'A lockfile, checksums, and trust for teams',
					]}
					command="proto pin node 24"
					docsHref="/proto/docs"
					eyebrow="Version manager"
					eyebrowClass="text-proto-800 dark:text-proto-300"
					href="/proto"
					logo={<ProtoLogo />}
					name="Proto"
					title="Never switch versions by hand again"
				/>
			</div>
		</section>
	);
}

function Packages() {
	const items = [
		{
			icon: <Puzzle />,
			title: 'WASM plugins',
			tag: 'Platform',
			body: 'Extend Moon and Proto with plugins written in Rust that compiles to WebAssembly.',
			href: '/wasm/docs',
			label: 'Plugin docs',
		},
		{
			icon: <Braces />,
			title: 'Schematic',
			tag: 'Rust crate',
			body: 'Layered configuration and schemas. Load, merge, and validate config, then generate types from the same structs.',
			href: '/schematic',
			label: 'Explore Schematic',
		},
		{
			icon: <SquareTerminal />,
			title: 'Starbase',
			tag: 'Rust crate',
			body: 'The framework for command line apps and developer tools that Moon and Proto are built on.',
			href: 'https://github.com/moonrepo/starbase',
			label: 'View on GitHub',
		},
		{
			icon: <Workflow />,
			title: 'GitHub Actions',
			tag: 'CI',
			body: (
				<>
					<code className={code}>setup-toolchain</code>,{' '}
					<code className={code}>setup-rust</code>, and{' '}
					<code className={code}>run-report-action</code> bring the same tools
					and run reports into your workflows.
				</>
			),
			href: '/moon/docs/guides/ci',
			label: 'Set up CI',
		},
	];

	return (
		<section>
			<div className="grid overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
				{items.map((item) => (
					<div
						className={cn(
							'-mt-px -ml-px flex flex-col border-t border-l px-6 py-10 md:px-8',
							dashed,
						)}
						key={item.title}
					>
						<Heading className="flex items-center gap-3" level={3} size="card">
							<span className={cn('[&_svg]:size-6', icon)}>{item.icon}</span>
							{item.title}
						</Heading>
						<Text className="mt-2" tone="muted" variant="tech">
							{item.tag}
						</Text>
						<Text className="mt-4" tone="muted" variant="small">
							{item.body}
						</Text>
						<a className={cn(textLink, 'mt-auto pt-6')} href={item.href}>
							{item.label}
							<ArrowRight className="size-4" />
						</a>
					</div>
				))}
			</div>
		</section>
	);
}

function Together() {
	const steps = [
		{
			label: '1 · Configure',
			labelClass: accent,
			title: 'Schematic',
			body: (
				<>
					Configure your environment. Pin tools in{' '}
					<code className={code}>.prototools</code> files, and tasks in{' '}
					<code className={code}>.moon</code>.
				</>
			),
		},
		{
			label: '2 · Install',
			labelClass: 'text-proto-800 dark:text-proto-300',
			title: 'Proto',
			body: 'Installs every pinned tool, the same way on macOS, Linux, and Windows.',
		},
		{
			label: '3 · Build',
			labelClass: 'text-moon-700 dark:text-moon-300',
			title: 'Moon',
			body: 'Runs the tasks your change affects, and restores the rest from cache.',
		},
		{
			label: '4 · Test',
			labelClass: accent,
			title: 'CI',
			body: (
				<>
					<code className={code}>setup-toolchain</code> installs the toolchains,
					and <code className={code}>moon ci</code> runs what changed.
				</>
			),
		},
	];

	return (
		<section className={cn('px-6 pt-[60px] pb-16 md:px-12', panel)}>
			<Heading level={2}>Better together</Heading>

			<div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
				{steps.map((step, i) => (
					<div className="contents" key={step.label}>
						{i > 0 && (
							<ArrowRight
								aria-hidden="true"
								className={cn(
									'size-5 rotate-90 self-center justify-self-center lg:rotate-0',
									accent,
								)}
							/>
						)}
						<div
							className={cn(
								'rounded-[10px] border border-dashed border-olive p-6',
								card,
							)}
						>
							<Text className={step.labelClass} tone="inherit" variant="tech">
								{step.label}
							</Text>
							<Heading className="mt-3" level={3} size="card">
								{step.title}
							</Heading>
							<Text className="mt-3" tone="muted" variant="small">
								{step.body}
							</Text>
						</div>
					</div>
				))}
			</div>

			<div className="grid md:grid-cols-2 md:gap-12 mt-6">
				<div>
					<CodeBlock
						code={`proto install    # from .prototools
moon run :build  # skips cached work
moon ci          # runs what changed`}
						lang="shell"
					/>
				</div>

				<div>
					<div
						className={cn(
							'flex flex-col gap-4 p-4 sm:flex-row sm:items-center',
							panel,
						)}
					>
						<Puzzle className={cn('size-6 shrink-0', icon)} />
						<Text className="flex-1" variant="small">
							<strong>WASM plugins extend every step:</strong> new tools for
							Proto, and new toolchains and extensions for Moon.{' '}
							<a className={cn(textLink, 'shrink-0')} href="/wasm/docs">
								Documentation
								<ArrowRight className="size-4" />
							</a>
						</Text>
					</div>
				</div>
			</div>
		</section>
	);
}

function Principles() {
	return (
		<GridBlock
			items={[
				{
					icon: <Zap />,
					title: 'Rust, top to bottom',
					body: 'The CLIs and the libraries they share are written in Rust, and run on macOS, Linux, and Windows.',
				},
				{
					icon: <Globe />,
					title: 'Any language',
					body: 'Node.js, Bun, Deno, Go, Rust, Python, and more are built-in, with anything else easily pluggable.',
				},
				{
					icon: <Puzzle />,
					title: 'Extensible with WASM',
					body: 'Every Proto tool and Moon toolchain is a WebAssembly plugin. Write your own in any language that compiles to WASM.',
				},
				{
					icon: <Layers />,
					title: 'Adopt one step at a time',
					body: 'Proto reads the version files you already have, and Moon only manages the projects you point it at.',
				},
				{
					icon: <Bot />,
					title: 'Ready for agents',
					body: (
						<>
							<code className={code}>moon mcp</code> and{' '}
							<code className={code}>proto mcp</code> give coding agents your
							projects, tasks, and tools as JSON.
						</>
					),
				},
				{
					icon: <Scale />,
					title: 'Open source, free to use',
					body: 'MIT licensed, with no paid tier and nothing to sign up for.',
				},
			]}
			wrap
		/>
	);
}

function Languages() {
	const languages = [
		{ icon: siNodedotjs, label: 'Node' },
		{ icon: siBun, label: 'Bun' },
		{ icon: siDeno, label: 'Deno' },
		{ icon: siPython, label: 'Python' },
		{ icon: siGo, label: 'Go' },
		{ icon: siRust, label: 'Rust' },
		{ icon: siSwift, label: 'Swift' },
		{ icon: siKotlin, label: 'Kotlin' },
		{ icon: siZig, label: 'Zig' },
	];

	return (
		<ShowcaseBlock
			action={
				<div className="flex flex-wrap gap-4">
					<ButtonLink
						href="/proto/docs/tool#built-in-tools"
						variant="secondary"
					>
						Proto tools
					</ButtonLink>
					<ButtonLink href="/moon/docs/toolchain" variant="secondary">
						Moon toolchains
					</ButtonLink>
				</div>
			}
			footnote="Another 140+ tools are in the community and third-party plugin registries, and backends install any npm package or crate."
			items={languages.map((language) => ({
				icon: <BrandIcon className="size-12" icon={language.icon} />,
				label: language.label,
			}))}
			subtitle="Proto installs Node, Python, Go, Rust, and many more by name, and Moon
				builds on them with toolchains for the most popular languages. Anything
				else with a command still runs as a task."
			title="Every language, one ecosystem"
		/>
	);
}

function OpenSource() {
	return (
		<HorizontalCtaBlock
			primaryAction={
				<ButtonLink href={GITHUB_URL}>
					<BrandIcon className="mr-3 size-5" icon={siGithub} />
					View on GitHub
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href={DISCORD_URL} variant="secondary">
					<BrandIcon
						className="mr-3 h-5 w-auto"
						icon={siDiscord}
						viewBox="0 2.85 24 18.3"
					/>
					Join Discord
				</ButtonLink>
			}
			subtitle="Every tool and library is MIT licensed and developed on GitHub. Ask
				questions and share what you're building on Discord."
			title="Built in the open"
		/>
	);
}

function Latest({ posts }: { posts: BlogPost[] }) {
	return (
		<section className="px-6 pt-[60px] pb-16 md:px-12">
			<div className="flex flex-wrap items-baseline justify-between gap-4">
				<Heading level={2}>What’s new</Heading>
				<a className={textLink} href="/blog">
					All posts
					<ArrowRight className="size-4" />
				</a>
			</div>

			<div className="mt-10 grid gap-6 md:grid-cols-3">
				{posts.map((post) => (
					<article
						className={cn(
							'flex flex-col rounded-[14px] border border-olive/50 p-7 dark:border-graphite-500',
							card,
						)}
						key={post.url}
					>
						<BlogMeta post={post} />
						<Heading className="mt-3" level={3} size="card">
							<a className="hover:underline" href={post.url}>
								{post.title}
							</a>
						</Heading>
						{post.description && (
							<Text className="mt-3 line-clamp-3" tone="muted" variant="small">
								{post.description}
							</Text>
						)}
						<BlogTags className="mt-auto pt-6" tags={post.tags} />
					</article>
				))}
			</div>
		</section>
	);
}

function Faq() {
	return (
		<FaqBlock
			questions={[
				{
					question: 'What happened to moonrepo?',
					answer: (
						<>
							moonrepo is now Titon. The company has a new name and website, but
							Moon and Proto are the same tools, by the same team.{' '}
							<a className={link} href="/blog/titon">
								Read the announcement
							</a>
							.
						</>
					),
				},
				{
					question: 'Do I need both Moon and Proto?',
					answer: (
						<>
							No. Each works on its own: Proto manages tool versions, and Moon
							runs your tasks. When you use both, Moon reads the same{' '}
							<code className={code}>.prototools</code>, so versions are pinned
							in one place.
						</>
					),
				},
				{
					question: 'Which one should I start with?',
					answer:
						'If you’re juggling language versions across projects, start with Proto. If CI is slow, or your repository has many projects, start with Moon. You can add the other later.',
				},
				{
					question: 'Is there a paid tier?',
					answer:
						'No. Every tool and library is MIT licensed, and every feature is free. You can even host Moon’s remote cache yourself.',
				},
				{
					question: 'Do I need to know Rust?',
					answer:
						'No. Moon and Proto are command line tools configured with plain files, and plugins can be written in any language that compiles to WebAssembly. Rust only matters if you use Schematic or Starbase in your own projects.',
				},
			]}
		/>
	);
}

export function Home({ posts = [] }: { posts?: BlogPost[] }) {
	return (
		<>
			<Hero latest={posts[0]} />
			<Divider />
			<Hatch />

			<HeadingBlock id="tools" title="Everything we build" />
			<Divider />
			<Tools />
			<Divider />
			<Packages />
			<Divider />
			<Together />
			<Hatch />

			<HeadingBlock title="What every tool shares" />
			<Divider />
			<Principles />
			<Hatch />

			<Languages />
			<Hatch />

			{posts.length > 0 && (
				<>
					<Latest posts={posts} />
					<Hatch />
				</>
			)}

			<OpenSource />
			<Divider />
			<Faq />
		</>
	);
}
