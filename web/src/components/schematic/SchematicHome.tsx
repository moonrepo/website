import { ButtonLink } from '@moonrepo/ui/components/Button';
import { Divider, Figure, Hatch } from '@moonrepo/ui/layout/Frame';
import { code, heading, wordmark } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import {
	ArrowRight,
	Braces,
	FileCode,
	Layers,
	ShieldCheck,
	Sparkle,
} from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { SchematicHeroArt } from '../HeroArt';
import { FeatureBlock } from '../ui/layout/FeatureBlock';
import { GridBlock } from '../ui/layout/GridBlock';
import { HeadingBlock } from '../ui/layout/HeadingBlock';
import { HeroBlock } from '../ui/layout/HeroBlock';
import { ShowcaseBlock } from '../ui/layout/ShowcaseBlock';
import { Step, StepsBlock } from '../ui/layout/StepsBlock';

const pill =
	'flex min-h-[46px] items-center rounded-md border border-taupe/50 bg-paper-200 px-4 py-2 text-graphite-700 text-body dark:border-white/5 dark:bg-graphite-surface dark:text-sand';
const link = 'underline underline-offset-2';

function SchematicLogo() {
	return (
		<div className="flex items-center gap-5 md:gap-7">
			<span className="relative size-[72px] shrink-0">
				<span className="absolute bottom-0 left-0 flex size-[66px] items-center justify-center rounded-full bg-olive dark:bg-tangerine">
					<Braces className="size-8 text-paper-50 dark:text-graphite-800" />
				</span>
				<Sparkle className="absolute -top-1 -right-1 size-8 fill-tangerine text-tangerine dark:fill-paper-100 dark:text-paper-100" />
			</span>
			<span
				className={cn(heading, wordmark, 'text-display-2 md:text-display-1')}
			>
				SCHEMATIC
			</span>
		</div>
	);
}

function Hero() {
	return (
		<HeroBlock
			art={<SchematicHeroArt />}
			content={
				<Figure caption="Load layered config">
					<CodeBlock
						code={`use schematic::Config;

#[derive(Config)]
struct AppConfig {
    #[setting(default = "0.0.0.0", env = "HOST")]
    pub host: String,

    #[setting(default = 3000, env = "PORT")]
    pub port: usize,

    #[setting(default = true)]
    pub secure: bool,
}

let result = ConfigLoader::<AppConfig>::new()
    .file("config.yaml")?
    .load()?;`}
						lang="rust"
					/>
				</Figure>
			}
			footnote="Powered by serde. Supports JSON, TOML, YAML, and more."
			logo={<SchematicLogo />}
			primaryAction={
				<ButtonLink href="/schematic/docs">
					Learn more
					<ArrowRight className="ml-3 size-5" />
				</ButtonLink>
			}
			secondaryAction={
				<ButtonLink
					href="https://crates.io/crates/schematic"
					variant="secondary"
				>
					crates.io
				</ButtonLink>
			}
			subtitle="Load, merge, and validate config from files, URLs, and environment
					variables, then generate types from the same structs."
			title={
				<>
					Layered configuration and schemas for{' '}
					<span className={code}>Rust</span>.
				</>
			}
		/>
	);
}

function Config() {
	return (
		<FeatureBlock
			bullets={[
				'Partial layers merged in order',
				'Default values and environment variables',
				'Merge strategies and validation rules',
				'Extend configs from files or URLs',
			]}
			eyebrow="Configuration"
			figure={
				<Figure caption="Derive a config" className="w-full">
					<CodeBlock
						code={`use schematic::{Config, validate, merge};

#[derive(Config)]
struct NavConfig {
    #[setting(default = "Navigation", env = "NAV_TITLE")]
    pub title: String,

    #[setting(validate = validate::url)]
    pub url: String,

    #[setting(merge = merge::append_vec)]
    pub links: Vec<String>,
}`}
						lang="rust"
					/>
				</Figure>
			}
			linkHref="/schematic/docs/config"
			linkLabel="Learn more about config"
			subtitle={
				<>
					Derive <code className={code}>Config</code> on a struct or enum and
					let schematic handle the layering, merging, and more.
				</>
			}
			title="Codify settings"
		/>
	);
}

function Schema() {
	return (
		<FeatureBlock
			bullets={[
				'TypeScript types',
				'JSON schemas',
				'Markdown API documentation',
				'Config file templates',
			]}
			eyebrow="Schemas"
			figure={
				<Figure caption="Derive a schema" className="w-full">
					<CodeBlock
						code={`use schematic::Schematic;

#[derive(Schematic)]
struct User {
    pub name: String,
    pub age: usize,
}`}
						lang="rust"
					/>

					<div className="mt-4">
						<CodeBlock
							code={`#[automatically_derived]
impl schematic::Schematic for User {
    fn schema_name() -> Option<String> {
        Some("User".into())
    }

    fn build_schema(mut schema: schematic::SchemaBuilder) -> schematic::Schema {
        use schematic::schema::*;
        schema.structure(StructType::new([
            ("name".into(), SchemaField::new(schema.infer::<String>())),
            ("age".into(), SchemaField::new(schema.infer::<usize>())),
        ]))
    }
}`}
							lang="rust"
						/>
					</div>
				</Figure>
			}
			linkHref="/schematic/docs/schema"
			linkLabel="Learn more about schemas"
			reversed
			subtitle="Model any Rust type as a schema, and render it to other formats through powerful code generation."
			title="Model any type"
		/>
	);
}

function Benefits() {
	const ulClass =
		'flex flex-col gap-1 mt-5 ml-5 list-disc text-body-sm marker:text-xs';

	const benefits = [
		{
			icon: <Layers />,
			title: 'Layered sources',
			body: (
				<ul className={ulClass}>
					<li>Files, secure URLs, and inline code</li>
					<li>Each layer is a typed partial</li>
					<li>
						Final config has no <code className={code}>Option</code> unwrapping
					</li>
				</ul>
			),
		},
		{
			icon: <ShieldCheck />,
			title: 'Validated data',
			body: (
				<ul className={ulClass}>
					<li>Built-in and custom validation rules</li>
					<li>On by default via the validate feature</li>
					<li>Context available to validators</li>
				</ul>
			),
		},
		{
			icon: <FileCode />,
			title: 'One source of truth',
			body: (
				<ul className={ulClass}>
					<li>Config structs/enums double as schemas</li>
					<li>No extra derive macros per output</li>
					<li>
						Custom renderers via <code className={code}>SchemaRenderer</code>
					</li>
				</ul>
			),
		},
	];

	return <GridBlock items={benefits} />;
}

function GetStarted() {
	return (
		<StepsBlock
			subtitle={
				<>
					Configuration is enabled by default. Schemas require the{' '}
					<code className={code}>schema</code> Cargo feature.
				</>
			}
			title="Easily get started"
		>
			<Step number={1} title="Add the crate">
				<CodeBlock code="cargo add schematic" lang="shell" />
			</Step>

			<Step number={2} title="Derive your shapes">
				<CodeBlock
					code={`#[derive(Config)]
struct AppConfig { ... }`}
					lang="rust"
				/>
			</Step>

			<Step number={3} title="Load your config">
				<CodeBlock
					code={`let mut loader = ConfigLoader::<AppConfig>::new();
loader.file("path/to/config.yaml")?;
loader.file("path/to/config.json")?;

let config = loader.load()?.config; // AppConfig`}
					lang="rust"
				/>
			</Step>

			<Step number={4} title="Generate types">
				<CodeBlock
					code={`let mut generator = SchemaGenerator::default();
generator.add::<AppConfig>();
generator.generate(
    PathBuf::from("types.ts"),
    TypeScriptRenderer::default(),
)?;`}
					lang="rust"
				/>
			</Step>
		</StepsBlock>
	);
}

function Formats() {
	const formats = ['JSON', 'TOML', 'YAML', 'PKL', 'RON', '...'];

	return (
		<ShowcaseBlock
			action={
				<div className="mt-4 flex flex-wrap gap-4">
					<div className={pill}>
						<span>
							Powers{' '}
							<a className={link} href="/moon">
								moon
							</a>{' '}
							and{' '}
							<a className={link} href="/proto">
								proto
							</a>
						</span>
					</div>
				</div>
			}
			items={formats.map((format) => ({
				label: (
					<span
						className={cn(
							'font-black font-display text-graphite-800 text-lg sm:text-2xl lg:text-[32px] dark:text-paper-100',
						)}
					>
						{format}
					</span>
				),
			}))}
			subtitle={
				<>
					Each format is an opt-in{' '}
					<a
						className={cn(link, 'dark:text-tangerine')}
						href="/schematic/docs/config#cargo-features"
					>
						Cargo feature
					</a>
					. Supports any additional serde compatible library!
				</>
			}
			title="Many formats"
		/>
	);
}

export function SchematicHome() {
	return (
		<>
			<Hero />
			<Hatch />

			<HeadingBlock title="Two features, one crate" />
			<Divider />
			<Config />
			<Divider />
			<Schema />
			<Hatch />

			<HeadingBlock title="Core benefits" />
			<Divider />
			<Benefits />
			<Hatch />

			<GetStarted />
			<Divider />
			<Formats />
		</>
	);
}
