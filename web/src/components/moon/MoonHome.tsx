import { Tabs } from '@base-ui/react/tabs';
import { ButtonLink } from '@moonrepo/ui/components/Button';
import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { Divider, Figure, Hatch } from '@moonrepo/ui/layout/Frame';
import {
	code,
	codeBox,
	heading,
	link,
	tech,
	wordmark,
} from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import {
	ArrowRight,
	Bell,
	FileCode,
	Filter,
	GitBranch,
	GitCommitHorizontal,
	Layers,
	Rocket,
	Server,
	Share2,
	SquareTerminal,
	Timer,
	UserRoundCog,
	Wand,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
	siBun,
	siDeno,
	siGithub,
	siGo,
	siNodedotjs,
	siRust,
	siTypescript,
} from 'simple-icons';
import { BrandIcon } from '@/components/BrandIcon';
import { CodeBlock } from '@/components/CodeBlock';
import { CheckBadge } from '@/components/ui/CheckBadge';
import { FactsBlock } from '../ui/layout/FactsBlock';
import { FaqBlock } from '../ui/layout/FaqBlock';
import { GridBlock } from '../ui/layout/GridBlock';
import { HeadingBlock } from '../ui/layout/HeadingBlock';
import { HeroBlock } from '../ui/layout/HeroBlock';
import { HorizontalCtaBlock } from '../ui/layout/HorizontalCtaBlock';
import { ShowcaseBlock } from '../ui/layout/ShowcaseBlock';
import { TwoColBlock } from '../ui/layout/TwoColBlock';
import { VerticalCtaBlock } from '../ui/layout/VerticalCtaBlock';

function MoonLogo() {
	return (
		<div className="flex items-center gap-7">
			<span className="relative size-[72px]">
				<span className="absolute bottom-0 left-0 size-16 rounded-full bg-moon" />
				<span className="absolute top-[14px] left-[30px] size-6 rounded-full bg-moon-800/60" />
				<span className="absolute top-0 right-0 size-7 rounded-full bg-[#c7b3f7] dark:bg-paper-100" />
			</span>
			<span className={cn(heading, wordmark, 'text-display-1')}>MOON</span>
		</div>
	);
}

// The 4 squares that prefix each line of moon's pipeline output
const checkpoints = {
	start: [
		'bg-graphite-800 dark:bg-graphite-500',
		'bg-graphite-500 dark:bg-graphite-500/80',
		'bg-taupe dark:bg-graphite-500/70',
		'bg-taupe/70 dark:bg-graphite-500/60',
	],
	passed: ['bg-moon', 'bg-moon/85', 'bg-moon/70', 'bg-moon/55'],
	cached: ['bg-olive', 'bg-olive/85', 'bg-olive/70', 'bg-olive/55'],
};

interface RunRow {
	comments?: string[];
	status: keyof typeof checkpoints;
	target: string;
}

function Prompt({ children }: { children: ReactNode }) {
	return (
		<div className="mb-3 whitespace-nowrap text-taupe dark:text-graphite-500">
			$ {children}
		</div>
	);
}

function RunOutput({
	cached,
	command,
	completed,
	rows,
	time,
}: {
	cached?: number;
	command: string;
	completed: number;
	rows: RunRow[];
	time: string;
}) {
	const strong = 'font-bold text-graphite-700 dark:text-paper-50';

	return (
		<div className={cn(codeBox, 'overflow-x-auto px-6 py-4')}>
			<Prompt>{command}</Prompt>
			{rows.map((row, i) => (
				<div
					className="flex items-center gap-2.5 whitespace-nowrap"
					// biome-ignore lint/suspicious/noArrayIndexKey: a target can start and finish on separate rows
					key={i}
				>
					<span className="flex gap-[3px]">
						{checkpoints[row.status].map((color) => (
							<span className={cn('size-[5px]', color)} key={color} />
						))}
					</span>
					<span className="text-graphite-700 dark:text-paper-50">
						{row.target}
					</span>
					{row.comments && (
						<span className="text-taupe dark:text-graphite-500">
							({row.comments.join(', ')})
						</span>
					)}
				</div>
			))}
			<div className={cn('mt-[14px]', strong)}>
				Tasks:{' '}
				<span className="font-normal text-moon dark:text-moon-400">
					{completed} completed
				</span>
				{cached !== undefined && (
					<span className="font-normal text-olive dark:text-tangerine">
						{' '}
						({cached} cached)
					</span>
				)}
			</div>
			<div className={cn('pl-2', strong)}>
				Time: <span className="font-normal">{time}</span>
			</div>
		</div>
	);
}

function AffectedOutput() {
	const reasons = [
		{
			target: 'ui:build',
			reason: 'affected by file',
			subject: 'packages/ui/src/Button.tsx',
		},
		{
			target: 'web:build',
			reason: 'affected by dependency task',
			subject: 'ui:build',
		},
		{
			target: 'web:test',
			reason: 'affected by dependency task',
			subject: 'web:build',
			hops: 2,
		},
	];

	return (
		<div className={cn(codeBox, 'overflow-x-auto px-6 py-4')}>
			<Prompt>moon ci</Prompt>
			<div className="font-bold text-graphite-700 dark:text-paper-50">
				Tracking affected tasks
			</div>
			{reasons.map((line) => (
				<div className="whitespace-nowrap pl-6" key={line.target}>
					<span className="text-moon dark:text-moon-400">{line.target}</span>{' '}
					<span className="text-taupe dark:text-graphite-500">
						{line.reason}
					</span>{' '}
					<span className="text-graphite-700 dark:text-paper-50">
						{line.subject}
					</span>
					{line.hops && (
						<span className="text-taupe dark:text-graphite-500">
							{' '}
							({line.hops} hops away)
						</span>
					)}
				</div>
			))}
		</div>
	);
}

const tabList =
	'flex gap-6 border-b border-dashed border-olive/60 dark:border-graphite-500';
const tab = cn(
	tech,
	'-mb-px cursor-pointer border-b-2 border-transparent pb-2 text-graphite-500 transition-colors dark:text-sand',
	'hover:text-graphite-800 dark:hover:text-paper-50',
	'data-active:border-moon data-active:text-graphite-800 dark:data-active:border-moon-400 dark:data-active:text-paper-50',
	'focus-visible:outline-2 focus-visible:outline-olive focus-visible:outline-offset-2',
);

function HeroDemo() {
	return (
		<Tabs.Root defaultValue="run">
			<Tabs.List className={tabList}>
				<Tabs.Tab className={tab} value="configure">
					Configure
				</Tabs.Tab>
				<Tabs.Tab className={tab} value="execute">
					Execute
				</Tabs.Tab>
				<Tabs.Tab className={tab} value="explain">
					Explain
				</Tabs.Tab>
			</Tabs.List>

			<div className="mt-5 text-code lg:min-h-[248px]">
				<Tabs.Panel value="configure">
					<CodeBlock
						code={`# apps/web/moon.yml

language: 'typescript'
dependsOn: ['ui', 'api-client']

tasks:
  build:
    command: 'vite build'
    inputs: ['src/**/*']
    outputs: ['dist']
    deps: ['^:build']
`}
						lang="yaml"
					/>
				</Tabs.Panel>
				<Tabs.Panel value="execute">
					<RunOutput
						cached={2}
						command="moon run web:build"
						completed={3}
						rows={[
							{
								status: 'cached',
								target: 'ui:build',
								comments: ['cached', '3f9a1c2e'],
							},
							{
								status: 'cached',
								target: 'api-client:build',
								comments: ['cached', '8b20d4f1'],
							},
							{ status: 'start', target: 'web:build' },
							{
								status: 'passed',
								target: 'web:build',
								comments: ['1.2s', '51c7e9a0'],
							},
						]}
						time="1.3s"
					/>
				</Tabs.Panel>
				<Tabs.Panel value="explain">
					<AffectedOutput />
				</Tabs.Panel>
			</div>
		</Tabs.Root>
	);
}

function Hero() {
	return (
		<HeroBlock
			content={
				<Figure caption="To the moon">
					<HeroDemo />
				</Figure>
			}
			footnote={
				<>
					Toolchains for Node.js, Go, Rust, Python,{' '}
					<a className={link} href="/moon/docs/toolchain">
						and more
					</a>
					.
				</>
			}
			logo={<MoonLogo />}
			primaryAction={
				<ButtonLink href="/moon/docs">
					Get started
					<Rocket className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="#adopt" variant="secondary">
					Migrate to
				</ButtonLink>
			}
			subtitle="moon is a build system for monorepos in any language. It installs your
					tools, runs only what changed, and shares its cache with your team and
					CI."
			title="Never run the same task twice"
		/>
	);
}

function Facts() {
	return (
		<FactsBlock
			facts={[
				'Written in Rust',
				'All operating systems',
				'MIT licensed',
				'Free to use',
			]}
		/>
	);
}

function Positioning() {
	return (
		<GridBlock
			alternate
			items={[
				{
					title: 'Too simple: Shell scripts',
					body: "Quick to start. Then every project copies the same scripts, CI re-runs everything on every push, and nobody's sure which tool version built what.",
				},
				{
					title: 'Simply perfect: moon',
					body: 'A real dependency graph, caching, and pinned toolchains, configured in a few lines next to the code they describe. Adopt it one project at a time.',
				},
				{
					title: 'Too complex: Bazel-style build systems',
					body: "Difficult to use correctly but works at scale. Once you've written your BUILD files and moved the whole repository over.",
				},
			]}
		/>
	);
}

function Feature({
	body,
	bullets,
	caption,
	eyebrow,
	figure,
	href,
	id,
	linkLabel,
	reversed,
	title,
}: {
	body: ReactNode;
	bullets: ReactNode[];
	caption: string;
	eyebrow: string;
	figure: ReactNode;
	href: string;
	id?: string;
	linkLabel: string;
	reversed?: boolean;
	title: ReactNode;
}) {
	return (
		<TwoColBlock
			id={id}
			left={
				<>
					<Text tone="accent" variant="tech">
						{eyebrow}
					</Text>
					<Heading className="mt-4" level={2} size="subtitle">
						{title}
					</Heading>
					<Text className="mt-6" tone="muted">
						{body}
					</Text>
					<ul className="mt-8 space-y-4">
						{bullets.map((bullet, i) => (
							<li
								className="flex gap-3 text-body-sm text-graphite-800 dark:text-paper-50"
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								key={i}
							>
								<CheckBadge className="mt-[3px]" />
								<span>{bullet}</span>
							</li>
						))}
					</ul>
					<a
						className={cn(
							link,
							'mt-8 inline-flex items-center gap-2 text-body-sm text-olive dark:text-tangerine',
						)}
						href={href}
					>
						{linkLabel}
						<ArrowRight className="size-4" />
					</a>
				</>
			}
			reversed={reversed}
			right={
				<Figure caption={caption} className="w-full">
					{figure}
				</Figure>
			}
		/>
	);
}

function Caching() {
	return (
		<Feature
			body="moon hashes every input to a task, including files, environment variables, dependencies, and tool versions. When nothing changed, it restores the outputs instead of running the task. When something did, it tells you exactly why the task is running."
			bullets={[
				'Runs only the tasks your change affects, plus the tasks that depend on them',
				'Restores outputs from a local content-addressable cache, which stores each file once',
				'Shares the cache with teammates and CI through any server that speaks the Bazel Remote Execution API',
			]}
			caption="Run it again"
			eyebrow="Caching & affected"
			figure={
				<RunOutput
					cached={3}
					command="moon run web:build"
					completed={3}
					rows={[
						{
							status: 'cached',
							target: 'ui:build',
							comments: ['cached', '3f9a1c2e'],
						},
						{
							status: 'cached',
							target: 'api-client:build',
							comments: ['cached', '8b20d4f1'],
						},
						{
							status: 'cached',
							target: 'web:build',
							comments: ['cached', '51c7e9a0'],
						},
					]}
					time="94ms"
				/>
			}
			href="/moon/docs/advanced/cache"
			linkLabel="How caching works"
			title="Skip everything that didn't change"
		/>
	);
}

function Toolchain() {
	return (
		<Feature
			body={
				<>
					Declare your languages and package managers once. moon downloads the
					exact versions, installs dependencies when a lockfile changes, and
					runs every task with them, on laptops and in CI alike. It's powered by{' '}
					<a className={link} href="/proto">
						proto
					</a>
					, our multi-language version manager.
				</>
			}
			bullets={[
				'Pin versions for the whole workspace, or override them per project',
				<>
					Already pinned in <code className={code}>.prototools</code>? moon
					reads those too
				</>,
				<>
					No version set? moon uses the tools already on your{' '}
					<code className={code}>PATH</code>
				</>,
			]}
			caption="Pin for everyone"
			eyebrow="Integrated toolchains"
			figure={
				<CodeBlock
					code={`# .moon/toolchains.yml

javascript:
  packageManager: 'pnpm'

node:
  version: '24.11.0'

pnpm:
  version: '10.20.0'

rust:
  version: '1.91.0'
`}
					lang="yaml"
				/>
			}
			href="/moon/docs/toolchain"
			linkLabel="Set up the toolchain"
			reversed
			title="Same tools, same versions, on every machine"
		/>
	);
}

function Inheritance() {
	return (
		<Feature
			body="Define shared tasks at the root of your repository, and moon applies them to every project that matches by toolchain, language, stack, layer, tags, or files. Any project can extend, override, or opt-out of what it inherits."
			bullets={[
				'Replaces the scripts copied into every language manifest',
				'Merge, replace, or exclude inherited tasks in any project',
				<>
					<code className={code}>moon task</code> shows the final task after
					inheritance
				</>,
			]}
			caption="Scope by metadata"
			eyebrow="Task inheritance"
			figure={
				<CodeBlock
					code={`# .moon/tasks/node.yml

inheritedBy:
  toolchain: 'node'

tasks:
  lint:
    command: 'oxlint'
    inputs: ['src/**/*']
  test:
    command: 'vitest run'
    inputs: ['src/**/*', 'tests/**/*']
`}
					lang="yaml"
				/>
			}
			href="/moon/docs/task-inheritance"
			linkLabel="How task inheritance works"
			title="Write tasks once, every project gets it"
		/>
	);
}

function Languages() {
	const languages = [
		{
			icon: <BrandIcon className="size-12" icon={siNodedotjs} />,
			label: 'Node',
		},
		{ icon: <BrandIcon className="size-12" icon={siBun} />, label: 'Bun' },
		{ icon: <BrandIcon className="size-12" icon={siDeno} />, label: 'Deno' },
		{
			icon: <BrandIcon className="size-12" icon={siTypescript} />,
			label: 'TypeScript',
		},
		{ icon: <BrandIcon className="size-12" icon={siGo} />, label: 'Go' },
		{ icon: <BrandIcon className="size-12" icon={siRust} />, label: 'Rust' },
	];

	return (
		<ShowcaseBlock
			action={
				<ButtonLink href="/moon/docs/toolchain" variant="secondary">
					See supported languages
				</ButtonLink>
			}
			footnote="Toolchains are WASM plugins, so you can write your own!"
			items={languages}
			subtitle="Node, TypeScript, Python, Go, Rust, and more get the full treatment:
					pinned toolchains, dependency installs, and project dependencies read
					from their manifests. Anything else with a command runs as a system
					task, with the same caching and the same graph."
			title="Many languages, one graph"
		/>
	);
}

function ContinuousIntegration() {
	return (
		<Feature
			body={
				<>
					<code className={code}>moon ci</code> works out what changed in a pull
					request, runs only the affected tasks, and splits them across as many
					jobs as you have.
				</>
			}
			bullets={[
				<>
					Shard tasks across CI jobs with <code className={code}>--job</code>{' '}
					and <code className={code}>--job-total</code>
				</>,
				'Retry flaky tasks, and export traces and metrics over OpenTelemetry',
			]}
			caption="Simple workflow"
			eyebrow="Continuous integration"
			figure={
				<CodeBlock
					code={`# .github/workflows/ci.yml

steps:
  - uses: 'actions/checkout@v4'
    with:
      fetch-depth: 0
  - uses: 'moonrepo/setup-toolchain@v0'
  - run: 'moon ci'
					}`}
					lang="yaml"
				/>
			}
			href="/moon/docs/guides/ci"
			linkLabel="Run moon in CI"
			title="One command for CI"
		/>
	);
}

function Agents() {
	return (
		<Feature
			body="Coding agents guess less when the build system tells them what's going on. moon ships an MCP server, agent skills, and its query commands print JSON."
			bullets={[
				<>
					<code className={code}>moon mcp</code> gives agents your projects,
					tasks, changed files, and code generation templates
				</>,
				<>
					The <code className={code}>debug-task</code> skill walks an agent
					through why a task failed, missed the cache, or didn't run
				</>,
				<>
					<code className={code}>moon query</code> reports projects, tasks, and
					affected state as JSON
				</>,
			]}
			caption="Teach your agent moon"
			eyebrow="AI agents"
			figure={
				<>
					<div className={cn(codeBox, 'overflow-x-auto px-6 py-4')}>
						<Prompt>npx skills add moonrepo/moon --skill debug-task</Prompt>
						<div className="whitespace-nowrap text-graphite-700 dark:text-paper-50">
							<span className="text-moon dark:text-moon-400">
								&gt; /debug-task
							</span>{' '}
							Why isn't app:build being cached?
						</div>
					</div>

					<div className={cn(codeBox, 'overflow-x-auto px-6 py-4 mt-4')}>
						<Prompt>moon query tasks --affected</Prompt>
						<div className="whitespace-nowrap text-graphite-700 dark:text-paper-50">
							{`{ ... }`}
						</div>
					</div>
				</>
			}
			href="/moon/docs/guides/mcp"
			linkLabel="Connect an agent"
			reversed
			title="Your agents can ask moon why"
		/>
	);
}

function Toolbox() {
	const features = [
		{
			icon: <Wand />,
			title: 'Code generation',
			body: 'Scaffold projects and files from your own templates.',
		},
		{
			icon: <UserRoundCog className="fill-current" />,
			title: 'Code owners',
			body: 'Declare owners per project, and moon keeps CODEOWNERS in sync.',
		},
		{
			icon: <GitCommitHorizontal />,
			title: 'VCS hooks',
			body: 'Define hooks once, and they sync for every contributor.',
		},
		{
			icon: <Layers />,
			title: 'Project constraints',
			body: 'Enforce the relationships allowed between layers and tags.',
		},
		{
			icon: <Filter />,
			title: 'Query language',
			body: 'Select the exact projects and tasks to run with MQL.',
		},
		{
			icon: <FileCode />,
			title: 'Config formats',
			body: 'Write configuration in YAML, JSON, TOML, HCL, or Pkl.',
		},
		{
			icon: <Share2 />,
			title: 'Shared worktree cache',
			body: 'Opt-in to share one cache across every VCS worktree on a machine.',
		},
		{
			icon: <Server />,
			title: 'Background daemon',
			body: 'Heavy work, like archiving outputs, moves off the main process.',
		},
		{
			icon: <Bell />,
			title: 'Notifications & webhooks',
			body: 'Get a desktop notification when a run finishes, and a webhook for pipeline events.',
		},
		{
			icon: <Timer />,
			title: 'Trace profiles',
			body: (
				<>
					Pass <code className={code}>--dump</code> to record a trace of any
					run, and see where the time goes.
				</>
			),
		},
		{
			icon: <GitBranch />,
			title: 'Advanced Git',
			body: 'Works with submodules, subtrees, worktrees, and bare repositories.',
		},
		{
			icon: <SquareTerminal />,
			title: 'VS Code extension',
			body: 'Browse projects, run tasks, and explore graphs from your editor.',
		},
	];

	return <GridBlock items={features} wrap />;
}

function InstallTabs() {
	const methods = [
		{
			value: 'unix',
			label: 'macOS & Linux',
			command: 'curl -fsSL https://moonrepo.dev/install/moon.sh | bash',
		},
		{
			value: 'windows',
			label: 'Windows',
			command: 'irm https://moonrepo.dev/install/moon.ps1 | iex',
		},
		{ value: 'proto', label: 'proto', command: 'proto install moon' },
		{
			value: 'npm',
			label: 'npm',
			command: 'npm install --save-dev @moonrepo/cli',
		},
	];

	return (
		<Tabs.Root defaultValue="unix">
			<Tabs.List className={cn(tabList, 'overflow-x-auto')}>
				{methods.map((method) => (
					<Tabs.Tab
						className={cn(tab, 'whitespace-nowrap')}
						key={method.value}
						value={method.value}
					>
						{method.label}
					</Tabs.Tab>
				))}
			</Tabs.List>

			{methods.map((method) => (
				<Tabs.Panel className="mt-4" key={method.value} value={method.value}>
					<CodeBlock code={method.command} lang="shell" />
				</Tabs.Panel>
			))}
		</Tabs.Root>
	);
}

function Step({
	children,
	number,
	title,
}: {
	children: ReactNode;
	number: number;
	title: string;
}) {
	return (
		<div className="min-w-0">
			<Heading className="flex items-center gap-4" level={3} size="card">
				<span className="flex size-[26px] shrink-0 items-center justify-center rounded-[3px] bg-moon font-bold font-display text-[14px] text-paper-50 dark:bg-moon-400 dark:text-graphite-800">
					{number}
				</span>
				{title}
			</Heading>

			<div className="mt-6">{children}</div>
		</div>
	);
}

function Adopt() {
	return (
		<section className="scroll-mt-24 px-6 pt-[60px] pb-16 md:px-12" id="adopt">
			<Heading level={2}>Start with one project. Keep everything else.</Heading>

			<Text className="mt-4 max-w-[720px]" tone="muted">
				moon works alongside your package manager's workspaces and your existing
				scripts. Bring one project over, or let a migration extension do most of
				the work.
			</Text>

			<div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-x-16">
				<Step number={1} title="Install moon">
					<InstallTabs />
				</Step>

				<Step number={2} title="Create a workspace">
					<CodeBlock code="moon init" lang="shell" />
				</Step>

				<Step number={3} title="Migrate (optional)">
					<CodeBlock
						code={`moon ext migrate-nx\nmoon ext migrate-turborepo`}
						lang="shell"
					/>
					<Text className="mt-3" tone="muted" variant="small">
						Converts your{' '}
						<a className={link} href="/moon/docs/extensions/migrate-nx">
							Nx
						</a>{' '}
						or{' '}
						<a className={link} href="/moon/docs/extensions/migrate-turborepo">
							Turborepo
						</a>{' '}
						configuration into moon's.
					</Text>
				</Step>

				<Step number={4} title="Run a task">
					<CodeBlock code="moon run :build" lang="shell" />
					<Text className="mt-3" tone="muted" variant="small">
						Then run it again, and watch it come from the cache.
					</Text>
				</Step>
			</div>
		</section>
	);
}

function OpenSource() {
	return (
		<HorizontalCtaBlock
			primaryAction={
				<ButtonLink href="https://github.com/moonrepo/moon">
					<BrandIcon className="mr-3 size-5" icon={siGithub} />
					View on GitHub
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="/moon/docs/guides/remote-cache" variant="secondary">
					Set up a remote cache
				</ButtonLink>
			}
			subtitle="moon is MIT licensed, with no paid tier, and nothing to sign up for.
					Host the remote cache yourself with any Bazel-compatible server, or
					point moon at the one you already run."
			title="Open source. Free to use."
		/>
	);
}

function Faq() {
	const questions = [
		{
			question: 'Is moon only for JavaScript?',
			answer:
				'No. Node.js, Bun, Deno, TypeScript, Go, and Rust have built-in toolchains, Python and Ruby are in preview, and anything with a command can run as a system task.',
		},
		{
			question: 'Does moon have to manage my tools?',
			answer: (
				<>
					No. The toolchain is opt-in for each language. Without a pinned
					version, moon uses whatever is already on your{' '}
					<code className={code}>PATH</code>.
				</>
			),
		},
		{
			question: 'Do we have to migrate everything at once?',
			answer:
				'No. moon only manages the projects you point it at, so you can start with one and grow from there.',
		},
		{
			question: 'Is there a paid tier?',
			answer:
				'No. moon is MIT licensed, and you can host the remote cache yourself. All core moon features are built-in and available for free.',
		},
		{
			question: 'Which platforms are supported?',
			answer:
				'Linux (x64 and ARM64, with glibc or musl), macOS (Apple Silicon and Intel), and Windows (x64).',
		},
	];

	return <FaqBlock questions={questions} />;
}

function FinalCta() {
	return (
		<VerticalCtaBlock
			content={<InstallTabs />}
			primaryAction={
				<ButtonLink href="/moon/docs">
					Get started
					<ArrowRight className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="/moon/docs/start" variant="secondary">
					Read the guide
				</ButtonLink>
			}
			title="Take your codebase to the moon!"
		/>
	);
}

export function MoonHome() {
	return (
		<>
			<Hero />
			<Divider />
			<Facts />
			<Hatch />

			<HeadingBlock title="Structure without the ceremony" />
			<Divider />
			<Positioning />
			<Divider />
			<Caching />
			<Divider />
			<Toolchain />
			<Divider />
			<Inheritance />
			<Hatch />

			<Languages />
			<Hatch />

			<ContinuousIntegration />
			<Divider />
			<Agents />
			<Hatch />

			<HeadingBlock title="And the rest of the toolbox" />
			<Divider />
			<Toolbox />
			<Hatch />

			<Adopt />
			<Divider />
			<OpenSource />
			<Hatch />

			<Faq />
			<Hatch />

			<FinalCta />
		</>
	);
}
