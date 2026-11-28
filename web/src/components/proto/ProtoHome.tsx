import { Tabs } from '@base-ui/react/tabs';
import { ButtonLink } from '@moonrepo/ui/components/Button';
import { Text } from '@moonrepo/ui/components/Text';
import { Divider, Figure, Hatch } from '@moonrepo/ui/layout/Frame';
import {
	accent,
	code,
	codeBox,
	heading,
	link,
	tech,
	wordmark,
} from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import {
	Activity,
	ArrowRight,
	CircleFadingArrowUp,
	Globe,
	Link2,
	Network,
	PackageCheck,
	Pin,
	ShieldCheck,
	Snowflake,
	Sparkle,
	SquareTerminal,
	Stethoscope,
	Tags,
	Trash2,
	Variable,
	WifiOff,
} from 'lucide-react';
import type { ReactNode } from 'react';
import {
	siBun,
	siDeno,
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
import { CodeBlock } from '@/components/CodeBlock';
import { ProtoHeroArt } from '../HeroArt';
import { FactsBlock } from '../ui/layout/FactsBlock';
import { FaqBlock } from '../ui/layout/FaqBlock';
import { FeatureBlock } from '../ui/layout/FeatureBlock';
import { GridBlock } from '../ui/layout/GridBlock';
import { HeadingBlock } from '../ui/layout/HeadingBlock';
import { HeroBlock } from '../ui/layout/HeroBlock';
import { HorizontalCtaBlock } from '../ui/layout/HorizontalCtaBlock';
import { ShowcaseBlock } from '../ui/layout/ShowcaseBlock';
import { Step, StepsBlock } from '../ui/layout/StepsBlock';
import { VerticalCtaBlock } from '../ui/layout/VerticalCtaBlock';

function ProtoLogo() {
	return (
		<div className="flex items-center gap-7">
			<span className="relative size-[72px]">
				<span className="absolute bottom-0 left-0 size-[66px] rounded-full bg-proto" />
				<span className="absolute top-[22px] left-[24px] h-8 w-3 rotate-[30deg] rounded-full bg-proto-800/70" />
				<Sparkle className="absolute -top-1 -right-1 size-8 fill-proto-300 text-proto-300 dark:fill-paper-100 dark:text-paper-100" />
			</span>
			<span className={cn(heading, wordmark, 'text-display-1')}>PROTO</span>
		</div>
	);
}

const dim = 'text-taupe dark:text-graphite-500';
const strong = 'text-graphite-700 dark:text-paper-50';

/** A rendered terminal session, for output that a code block can't highlight. */
function Terminal({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={cn(codeBox, 'overflow-x-auto px-6 py-4', className)}>
			{children}
		</div>
	);
}

/** A command typed at the prompt, with an optional trailing shell comment. */
function Command({
	children,
	comment,
}: {
	children: ReactNode;
	comment?: string;
}) {
	return (
		<div className={cn('whitespace-nowrap', strong)}>
			<span className={dim}>$ </span>
			{children}
			{comment && <span className={dim}> # {comment}</span>}
		</div>
	);
}

function Output({
	children,
	success,
}: {
	children: ReactNode;
	success?: boolean;
}) {
	return (
		<div
			className={cn(
				'mb-3 whitespace-nowrap last:mb-0',
				success ? 'text-highlight' : dim,
			)}
		>
			{children}
		</div>
	);
}

const tabList =
	'flex gap-6 border-b border-dashed border-olive/60 dark:border-graphite-500';
const tab = cn(
	tech,
	'-mb-px cursor-pointer border-b-2 border-transparent pb-2 text-graphite-500 transition-colors dark:text-sand',
	'hover:text-graphite-800 dark:hover:text-paper-50',
	'data-active:border-highlight data-active:text-graphite-800 dark:data-active:text-paper-50',
	'focus-visible:outline-2 focus-visible:outline-olive focus-visible:outline-offset-2',
);

function HeroDemo() {
	return (
		<Tabs.Root defaultValue="pin">
			<Tabs.List className={tabList}>
				<Tabs.Tab className={tab} value="pin">
					Pin
				</Tabs.Tab>
				<Tabs.Tab className={tab} value="install">
					Install
				</Tabs.Tab>
				<Tabs.Tab className={tab} value="switch">
					Switch
				</Tabs.Tab>
			</Tabs.List>

			<div className="mt-5 text-code">
				<Tabs.Panel value="pin">
					<CodeBlock
						code={`# ~/projects/app/.prototools

node = "24"
pnpm = "10"
python = "3.13"
go = "1.25"
`}
						lang="toml"
					/>
				</Tabs.Panel>

				<Tabs.Panel value="install">
					<Terminal>
						<Command>git clone git@github.com:acme/app.git && cd app</Command>
						<Command comment="Every tool the project pins, in parallel">
							proto install
						</Command>
						<Output success>
							Installed go, node, pnpm, and python in 6.4s!
						</Output>
						<Command>pnpm --version</Command>
						<Output>10.24.0</Output>
					</Terminal>
				</Tabs.Panel>

				<Tabs.Panel value="switch">
					<Terminal>
						<Command comment=".prototools">
							cd ~/projects/app && node --version
						</Command>
						<Output>v24.11.0</Output>
						<Command comment="server/.nvmrc">
							cd server && node --version
						</Command>
						<Output>v20.18.0</Output>
						<Command comment=".python-version">
							cd ~/projects/ml && python --version
						</Command>
						<Output>Python 3.12.8</Output>
					</Terminal>
				</Tabs.Panel>
			</div>
		</Tabs.Root>
	);
}

function Hero() {
	return (
		<HeroBlock
			art={<ProtoHeroArt />}
			content={
				<Figure caption="Polyglot">
					<HeroDemo />
				</Figure>
			}
			footnote={
				<>
					Node.js, Bun, Deno, Python, Go, Rust,{' '}
					<a className={link} href="/proto/docs/tool">
						and 140+ more
					</a>
					.
				</>
			}
			logo={<ProtoLogo />}
			primaryAction={
				<ButtonLink href="/proto/docs">
					Get started
					<Sparkle className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="#adopt" variant="secondary">
					Coming from another?
				</ButtonLink>
			}
			subtitle="proto is a version manager for every language. It installs any number of
					versions side by side, and runs the one each project pins, on every machine."
			title="Never switch versions by hand again"
		/>
	);
}

function Facts() {
	return (
		<FactsBlock
			facts={[
				'Written in Rust',
				'macOS, Linux & Windows',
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
					title: 'Too narrow: One per language',
					body: 'nvm, pyenv, rbenv, and friends. Each has its own installer, shell setup, version file, and commands, and most stop at macOS and Linux.',
				},
				{
					title: 'Just right: proto',
					body: 'One CLI for every language, on every operating system. It reads the version files you already have, and adds a lockfile, checksums, and trust when your team needs them.',
				},
				{
					title: 'Too heavy: Nix and containers',
					body: 'Fully reproducible environments, once everyone has rebuilt their setup around a new language or a container image.',
				},
			]}
		/>
	);
}

function DetectionTable() {
	const rows = [
		{ dir: '~/projects/app', version: '24', source: '.prototools' },
		{ dir: '~/projects/app/client', version: '>=20', source: 'package.json' },
		{ dir: '~/projects/app/server', version: '20.18.0', source: '.nvmrc' },
		{ dir: '~/projects/scripts', version: '18', source: '.nvmrc' },
		{ dir: '~/projects', version: '22', source: '~/.proto/.prototools' },
	];

	return (
		<div className={cn(codeBox, 'overflow-x-auto px-6 py-4')}>
			<table className="w-full whitespace-nowrap text-left">
				<thead className={dim}>
					<tr>
						<th className="pr-6 pb-2 font-normal">Directory</th>
						<th className="pr-6 pb-2 font-normal">Spec</th>
						<th className="pb-2 font-normal">Source</th>
					</tr>
				</thead>
				<tbody className={strong}>
					{rows.map((row) => (
						<tr key={row.dir}>
							<td className="py-0.5 pr-6">{row.dir}</td>
							<td className="py-0.5 pr-6 text-highlight">{row.version}</td>
							<td className={cn('py-0.5', dim)}>{row.source}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

function Detection() {
	return (
		<FeatureBlock
			bullets={[
				<>
					Reads <code className={code}>.nvmrc</code>,{' '}
					<code className={code}>.python-version</code>,{' '}
					<code className={code}>.ruby-version</code>,{' '}
					<code className={code}>go.mod</code>,{' '}
					<code className={code}>package.json</code>, and much more
				</>,
				<>
					A nested <code className={code}>.prototools</code> overrides pins for
					that directory
				</>,
				<>
					<code className={code}>PROTO_NODE_VERSION=20 node</code> overrides the
					version for a single command
				</>,
			]}
			eyebrow="Version detection"
			figure={
				<Figure caption="Detected per directory" className="w-full">
					<DetectionTable />
				</Figure>
			}
			linkHref="/proto/docs/detection"
			linkLabel="How detection works"
			subtitle={
				<>
					Every time a tool runs, proto works out which version the current
					directory needs, from a <code className={code}>.prototools</code> file
					or from the files your projects already have. Change directory, and
					the version changes with you.
				</>
			}
			title="The right version in every directory"
		/>
	);
}

function Team() {
	return (
		<FeatureBlock
			bullets={[
				<>
					<code className={code}>.protolock</code> records the resolved version,
					and the checksum of every download, for each platform
				</>,
				<>
					<code className={code}>proto lock --platform</code> locks macOS,
					Linux, and Windows from one machine
				</>,
				<>
					<code className={code}>--immutable-lockfile</code> fails CI instead of
					letting versions drift
				</>,
			]}
			eyebrow="Teams & lockfiles"
			figure={
				<Figure caption="Lock it for everyone" className="w-full">
					<CodeBlock
						code={`# .prototools

node = "24"
pnpm = "10"

[settings]
lockfile = true`}
						lang="toml"
					/>
					<div className="mt-4">
						<CodeBlock
							code={`# Lock every platform your team and CI use
proto lock --platform arm64-macos,x64-linux,x64-windows

# In CI, install exactly what's locked, or fail
proto install --immutable-lockfile`}
							lang="shell"
						/>
					</div>
				</Figure>
			}
			linkHref="/proto/docs/advanced/lockfile"
			linkLabel="How lockfiles work"
			reversed
			subtitle={
				<>
					Commit a <code className={code}>.prototools</code>, and a teammate's
					setup is one <code className={code}>proto install</code>: every tool
					the repository needs, installed in parallel. Turn on the lockfile, and
					a pin like <code className={code}>node = "24"</code> means the same
					release on every machine.
				</>
			}
			title="The same versions everywhere, down to the checksum"
		/>
	);
}

/** A GitHub Actions workflow, before and after replacing the setup actions. */
function WorkflowDiff() {
	const lines: { change?: 'add' | 'remove'; text: string }[] = [
		{ text: 'steps:' },
		{ text: '  - uses: actions/checkout@v4' },
		{ change: 'remove', text: '  - uses: actions/setup-node@v4' },
		{ change: 'remove', text: '    with:' },
		{ change: 'remove', text: "      node-version: '24'" },
		{ change: 'remove', text: '  - uses: actions/setup-python@v5' },
		{ change: 'remove', text: '    with:' },
		{ change: 'remove', text: "      python-version: '3.13'" },
		{ change: 'remove', text: '  - uses: actions/setup-go@v5' },
		{ change: 'remove', text: '    with:' },
		{ change: 'remove', text: "      go-version: '1.25'" },
		{ change: 'add', text: '  - uses: moonrepo/setup-toolchain@v0' },
		{ change: 'add', text: '    with:' },
		{ change: 'add', text: '      auto-install: true' },
	];

	return (
		<div className={cn(codeBox, 'overflow-x-auto px-6 py-4')}>
			<div className={cn('mb-3', dim)}># .github/workflows/ci.yml</div>
			{lines.map((line, i) => (
				<div
					className={cn(
						'whitespace-pre',
						line.change === 'remove' && dim,
						line.change === 'add' && 'text-highlight',
						!line.change && strong,
					)}
					// biome-ignore lint/suspicious/noArrayIndexKey: static lines, some repeat
					key={i}
				>
					<span aria-hidden="true" className="mr-3 select-none">
						{line.change === 'add' ? '+' : line.change === 'remove' ? '-' : ' '}
					</span>
					{line.text}
				</div>
			))}
		</div>
	);
}

function ContinuousIntegration() {
	return (
		<FeatureBlock
			bullets={[
				'Works on Linux, macOS, and Windows runners',
				<>
					Caches installed tools between runs, keyed on your{' '}
					<code className={code}>.prototools</code> and{' '}
					<code className={code}>.protolock</code>
				</>,
				'Other CI providers use the same install script you run locally',
			]}
			eyebrow="Continuous integration"
			figure={
				<Figure caption="One action for all of them" className="w-full">
					<WorkflowDiff />
				</Figure>
			}
			linkHref="/proto/docs/guides/ci"
			linkLabel="Run proto in CI"
			subtitle={
				<>
					On GitHub Actions,{' '}
					<code className={code}>moonrepo/setup-toolchain</code> installs proto,
					restores its store from the cache, and installs every pinned tool. One
					step replaces a setup action per language, and CI runs the versions
					your team runs locally.
				</>
			}
			title="One setup step for every language"
		/>
	);
}

function Security() {
	return (
		<FeatureBlock
			bullets={[
				<>
					Verifies SHA-256 and SHA-512 checksums, and minisign and PGP
					signatures, without <code className={code}>gpg</code> installed
				</>,
				<>
					A cloned repository can't set environment variables or load plugins
					until you <code className={code}>proto trust</code> it
				</>,
				'Plugins run as sandboxed WebAssembly, with limited access to your file system',
			]}
			eyebrow="Trust & verification"
			figure={
				<Figure caption="Pins apply, the rest waits" className="w-full">
					<CodeBlock
						code={`# .prototools

# Applied right away
node = "24.11.0"

# Ignored until you run \`proto trust\`
[env]
NODE_OPTIONS = "--require ./setup.js"

[plugins.tools]
my-tool = "https://example.com/my-tool.wasm"
`}
						lang="toml"
					/>
				</Figure>
			}
			linkHref="/proto/docs/trust"
			linkLabel="How trust works"
			reversed
			subtitle="proto downloads tools from the internet and runs them on your machine, so it
				checks every download against the checksum or signature its publisher
				provides. If they don't match, nothing is unpacked."
			title="Verified before anything runs"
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
				<ButtonLink href="/proto/docs/tool#built-in-tools" variant="secondary">
					See supported tools
				</ButtonLink>
			}
			footnote="Another 140+ tools are in the community and third-party plugin registries, and backends install any npm package or crate."
			items={languages.map((language) => ({
				icon: <BrandIcon className="size-12" icon={language.icon} />,
				label: language.label,
			}))}
			subtitle="Node, Python, Go, Rust, and many more are built in, along with their
				package managers, like npm, pnpm, and uv. Each one works
				by name, with no plugin to configure."
			title="Every language, one CLI"
		/>
	);
}

function PluginTraits() {
	return (
		<GridBlock
			items={[
				{
					icon: <ShieldCheck />,
					title: 'Sandboxed',
					body: 'Each plugin runs in its own memory, and only reaches the parts of your file system that proto maps into it.',
				},
				{
					icon: <Globe />,
					title: 'Portable',
					body: (
						<>
							One <code className={code}>.wasm</code> file runs on macOS, Linux,
							and Windows, so a plugin is built once and works everywhere.
						</>
					),
				},
				{
					icon: <PackageCheck />,
					title: 'Independent',
					body: 'A fix for a tool ships in its plugin, without waiting on a proto release, and you can pin the plugin version you trust.',
				},
			]}
		/>
	);
}

function WasmPlugins() {
	return (
		<FeatureBlock
			bullets={[
				<>
					Written in Rust with <code className={code}>proto_pdk</code>,
					implementing only the functions a tool needs
				</>,
				'Real code: parse version files, query APIs, verify signatures, or build from source',
				'Loaded from GitHub releases, any URL, a local file, or an OCI registry',
			]}
			eyebrow="Tool & backend plugins"
			figure={
				<Figure caption="Part of a tool plugin" className="w-full">
					<CodeBlock
						code={`#[plugin_fn]
pub fn load_versions(
    Json(_): Json<LoadVersionsInput>,
) -> FnResult<Json<LoadVersionsOutput>> {
    let tags = load_git_tags("https://github.com/example/protostar")?
        .into_iter()
        .filter_map(|tag| tag.strip_prefix('v').map(String::from))
        .collect();

    Ok(Json(LoadVersionsOutput::from(tags)?))
}

#[plugin_fn]
pub fn download_prebuilt(
    Json(input): Json<DownloadPrebuiltInput>,
) -> FnResult<Json<DownloadPrebuiltOutput>> {
    let env = get_host_environment()?;
    let version = &input.context.version;
    let arch = env.arch.to_rust_arch();
    let file = format!("protostar-{}-{arch}.tar.gz", env.os);
    let base = format!("https://example.com/releases/v{version}");

    Ok(Json(DownloadPrebuiltOutput {
        checksum_url: Some(format!("{base}/SHASUMS256.txt")),
        download_url: format!("{base}/{file}"),
        ..Default::default()
    }))
}`}
						lang="rust"
					/>
				</Figure>
			}
			linkHref="/wasm/docs/creating"
			linkLabel="Create a WASM plugin"
			subtitle={
				<>
					Every built-in tool and backend is a WASM plugin, and yours use the
					same API. A tool plugin installs one tool. A backend plugin installs
					from a whole ecosystem, like a package from a registry such as npm or
					Cargo.
				</>
			}
			title="Teach proto a tool, or a whole ecosystem"
		/>
	);
}

function Plugins() {
	return (
		<FeatureBlock
			bullets={[
				'Schema plugins get the same detection, checksums, and shims as built-in tools',
				<>
					<code className={code}>proto plugin search</code> finds plugins that
					others have published
				</>,
			]}
			eyebrow="Schema plugins"
			figure={
				<Figure caption="A whole plugin" className="w-full">
					<CodeBlock
						code={`# protostar.toml

format = "2"

[metadata]
name = "Protostar"
type = "cli"

[resolve]
git_url = "https://github.com/example/protostar"

[platform.linux]
download_name = "protostar-{arch}-unknown-linux-{libc}.tar.gz"

[platform.macos]
download_name = "protostar-{arch}-apple-darwin.tar.gz"

[platform.windows]
download_name = "protostar-{arch}-pc-windows-msvc.zip"

[install]
download_url = "https://github.com/example/protostar/releases/download/v{version}/{download_name}"
`}
						lang="toml"
					/>
				</Figure>
			}
			linkHref="/proto/docs/advanced/schema-plugin"
			linkLabel="Write a schema plugin"
			reversed
			subtitle="Most CLIs just publish prebuilt archives. Describe one in a short TOML,
				JSON, or YAML file, and proto's built-in schema plugin does the rest, with
				nothing to compile."
			title="Missing a tool? It's a TOML file away"
		/>
	);
}

function Agents() {
	return (
		<FeatureBlock
			bullets={[
				<>
					Shims are executables on <code className={code}>PATH</code>, so they
					work in an agent's non-interactive shell
				</>,
				'The CLI prints NDJSON instead of a terminal UI when it detects an agent',
				<>
					<code className={code}>proto mcp</code> lets agents install tools,
					list versions, and read your project's config as JSON
				</>,
			]}
			eyebrow="AI agents"
			figure={
				<Figure caption="Share it with the team" className="w-full">
					<CodeBlock
						code={`claude mcp add --scope project proto -- proto mcp`}
						lang="shell"
					/>
					<div className="mt-4">
						<CodeBlock
							code={`{
  "mcpServers": {
    "proto": {
      "command": "proto",
      "args": ["mcp"]
    }
  }
}`}
							lang="json"
						/>
					</div>
				</Figure>
			}
			linkHref="/proto/docs/guides/mcp"
			linkLabel="Connect an agent"
			subtitle="Coding agents run commands in fresh shells, which often skip the shell hooks
				that tools like nvm rely on. proto's shims are plain executables, so an
				agent runs the same version you do, and the CLI speaks JSON when it knows
				an agent is asking."
			title="Agents get the right version too"
		/>
	);
}

function Toolbox() {
	const features = [
		{
			icon: <SquareTerminal />,
			title: 'Shell activation',
			body: (
				<>
					Update <code className={code}>PATH</code> and environment variables as
					you change directories, with no shims in the way.
				</>
			),
		},
		{
			icon: <Link2 />,
			title: 'Binary linking',
			body: (
				<>
					Link a specific version into{' '}
					<code className={code}>~/.proto/bin</code>, for calls with no
					detection overhead.
				</>
			),
		},
		{
			icon: <Variable />,
			title: 'Environment variables',
			body: (
				<>
					Set <code className={code}>[env]</code> variables for a directory, or
					load them from <code className={code}>.env</code> files.
				</>
			),
		},
		{
			icon: <Tags />,
			title: 'Ranges & aliases',
			body: (
				<>
					Pin <code className={code}>24</code>,{' '}
					<code className={code}>^24.1</code>, <code className={code}>lts</code>
					, or an alias of your own.
				</>
			),
		},
		{
			icon: <CircleFadingArrowUp />,
			title: 'Outdated checks',
			body: (
				<>
					<code className={code}>proto outdated --update</code> moves every pin
					to its newest matching release.
				</>
			),
		},
		{
			icon: <WifiOff />,
			title: 'Offline mode',
			body: 'Installed tools keep working without a connection, and downloads fail fast instead of hanging.',
		},
		{
			icon: <Network />,
			title: 'Proxies & mirrors',
			body: 'Send downloads through an HTTP proxy, or rewrite their URLs to an internal mirror.',
		},
		{
			icon: <Activity />,
			title: 'OpenTelemetry',
			body: 'Export traces, metrics, and logs over OTLP, to see how installs behave across CI.',
		},
		{
			icon: <Stethoscope />,
			title: 'Diagnostics',
			body: (
				<>
					<code className={code}>proto diagnose</code> finds setup problems, and
					explains how to fix each one.
				</>
			),
		},
		{
			icon: <Pin />,
			title: 'Pin proto itself',
			body: (
				<>
					Pin proto in <code className={code}>.prototools</code> too, so
					everyone runs the same release.
				</>
			),
		},
		{
			icon: <Trash2 />,
			title: 'Cleanup',
			body: (
				<>
					<code className={code}>proto clean</code> removes the versions you
					haven't used in 30 days.
				</>
			),
		},
		{
			icon: <Snowflake />,
			title: 'Nix flake',
			body: 'Run proto from its flake, or add it to a NixOS or home-manager configuration.',
		},
	];

	return <GridBlock items={features} wrap />;
}

function MoonBridge() {
	return (
		<HorizontalCtaBlock
			primaryAction={
				<ButtonLink href="/moon">
					Meet moon
					<ArrowRight className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="/moon/docs/toolchain" variant="secondary">
					How moon uses proto
				</ButtonLink>
			}
			subtitle={
				<>
					proto focuses on tool versions. moon, our build system, adds tasks,
					caching, and affected detection on top, and reads the same{' '}
					<code className={code}>.prototools</code>, so nothing changes about
					how your tools are pinned.
				</>
			}
			title="Need a task runner too?"
		/>
	);
}

function InstallTabs() {
	const methods = [
		{
			value: 'unix',
			label: 'macOS & Linux',
			command: 'bash <(curl -fsSL https://moonrepo.dev/install/proto.sh)',
		},
		{
			value: 'windows',
			label: 'Windows',
			command:
				'irm https://moonrepo.dev/install/proto.ps1 | iex\n~\\.proto\\bin\\proto.exe setup',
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

function Adopt() {
	return (
		<StepsBlock
			subtitle={
				<>
					proto reads the version files your projects already use, so there's
					nothing to convert. Other version managers can stay installed while
					you try it: whichever comes first on your{' '}
					<code className={code}>PATH</code> wins.
				</>
			}
			title="Keep your version files. Keep nvm, for now."
		>
			<Step number={1} title="Install proto">
				<InstallTabs />
			</Step>

			<Step number={2} title="Install what your project needs">
				<CodeBlock code="proto install" lang="shell" />
				<Text className="mt-3" tone="muted" variant="small">
					Reads <code className={code}>.prototools</code>, along with files like{' '}
					<code className={code}>.nvmrc</code> and{' '}
					<code className={code}>.python-version</code>.
				</Text>
			</Step>

			<Step number={3} title="Pin anything that's missing">
				<CodeBlock code={'proto pin node 24\nproto pin pnpm 10'} lang="shell" />
				<Text className="mt-3" tone="muted" variant="small">
					Writes each pin to the closest{' '}
					<code className={code}>.prototools</code>.
				</Text>
			</Step>

			<Step number={4} title="Share it with your team">
				<CodeBlock
					code={'git add .prototools\ngit commit -m "Pin tool versions"'}
					lang="shell"
				/>
				<Text className="mt-3" tone="muted" variant="small">
					Teammates run <code className={code}>proto install</code>, and get the
					same versions.{' '}
					<a className={link} href="/proto/docs/start/team">
						Add a lockfile
					</a>{' '}
					to lock checksums too.
				</Text>
			</Step>
		</StepsBlock>
	);
}

function OpenSource() {
	return (
		<HorizontalCtaBlock
			primaryAction={
				<ButtonLink href="https://github.com/moonrepo/proto">
					<BrandIcon className="mr-3 size-5" icon={siGithub} />
					View on GitHub
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="/proto/changelog" variant="secondary">
					Read the changelog
				</ButtonLink>
			}
			subtitle="proto is MIT licensed, with no paid tier, and nothing to sign up for. Its
				built-in plugins are open source too, so you can read exactly how each
				tool is installed."
			title="Open source. Free to use."
		/>
	);
}

function Faq() {
	const questions = [
		{
			question: 'Do I have to convert my version files?',
			answer: (
				<>
					No. proto reads <code className={code}>.nvmrc</code>,{' '}
					<code className={code}>.node-version</code>,{' '}
					<code className={code}>.python-version</code>,{' '}
					<code className={code}>.ruby-version</code>,{' '}
					<code className={code}>go.mod</code>,{' '}
					<code className={code}>rust-toolchain.toml</code>, and{' '}
					<code className={code}>package.json</code>, among others. Move pins
					into <code className={code}>.prototools</code> when you want every
					tool in one place.
				</>
			),
		},
		{
			question: 'Can I keep nvm or pyenv installed?',
			answer: (
				<>
					Yes. Whichever comes first on your <code className={code}>PATH</code>{' '}
					wins, so put <code className={code}>~/.proto/shims</code> first when
					you're ready to switch, and remove the others when you're done.
				</>
			),
		},
		{
			question: 'Which platforms are supported?',
			answer:
				'macOS (Apple Silicon and Intel), Linux (x64 and ARM64, with glibc or musl), and Windows (x64), natively, without WSL. A few tools, like Ruby, are not available on Windows.',
		},
		{
			question: 'Does proto run tasks or install packages?',
			answer:
				'No. proto manages the versions of your tools, and your package managers keep managing packages. For tasks, moon builds on proto, and reads the same configuration.',
		},
		{
			question: 'How is proto different from asdf or mise?',
			answer:
				"asdf plugins are shell scripts, and asdf doesn't run on Windows. proto's plugins are sandboxed WebAssembly or a schema file, and run everywhere proto does. mise bundles tasks and machine setup into one CLI, while proto focuses on tool versions, and leaves tasks to moon.",
		},
		{
			question: 'Does it work offline?',
			answer:
				"Yes. Tools you've already installed run without a connection. proto detects when you're offline, and fails early on anything that needs a download.",
		},
	];

	return <FaqBlock questions={questions} />;
}

function FinalCta() {
	return (
		<VerticalCtaBlock
			content={<InstallTabs />}
			primaryAction={
				<ButtonLink href="/proto/docs">
					Get started
					<ArrowRight className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink href="/proto/docs/start" variant="secondary">
					Read the guide
				</ButtonLink>
			}
			title="Your whole toolchain, one command away"
		/>
	);
}

/** The proto product landing page sections, without the site header and footer. */
export function ProtoHome() {
	return (
		<>
			<Hero />
			<Divider />
			<Facts />
			<Hatch />

			<HeadingBlock
				title={
					<>
						Stop juggling <code className={cn(code, accent)}>nvm</code>,{' '}
						<code className={cn(code, accent)}>pyenv</code>, and{' '}
						<code className={cn(code, accent)}>rbenv</code>
					</>
				}
			/>
			<Divider />
			<Positioning />
			<Divider />
			<Detection />
			<Divider />
			<Team />
			<Divider />
			<ContinuousIntegration />
			<Divider />
			<Security />
			<Divider />
			<Agents />
			<Hatch />

			<Languages />
			<Hatch />

			<HeadingBlock title="Every tool is a WebAssembly plugin" />
			<Divider />
			<PluginTraits />
			<Divider />
			<WasmPlugins />
			<Divider />
			<Plugins />
			<Hatch />

			<HeadingBlock title="And the rest of the toolbox" />
			<Divider />
			<Toolbox />
			<Hatch />

			<MoonBridge />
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
