export const SITE_NAME = 'Titon';

export const SITE_URL = 'https://titon.dev';

export const SITE_DESCRIPTION =
	'Productivity tooling for developers and monorepos, from the build system Moon, to the toolchain manager Proto.';

const TWITTER_HANDLE = '@titontech';

export const DEFAULT_IMAGE = '/images/social.png';

const MAX_DESCRIPTION_LENGTH = 160;

export interface SeoOptions {
	/** page title, without the site name */
	title?: string;
	/** don't append the site name, for titles that already include it */
	titleOnly?: boolean;
	description?: string;
	/** path of the page, like `/moon/docs/task`, for canonical and OG URLs */
	path: string;
	/** absolute or root-relative image URL for social cards, instead of the default */
	image?: string;
	type?: 'website' | 'article';
	/** keep the page out of search engines, which still follow its links */
	noindex?: boolean;
	/** extra `article:*` or other OG meta, like `{ 'article:published_time': '...' }` */
	properties?: Record<string, string | undefined>;
	/** schema.org structured data, see `jsonLd.ts` */
	jsonLd?: JsonLd;
}

/** A schema.org object, like `{ '@type': 'WebSite' }`. */
export type JsonLd = { [key: string]: JsonLdValue };

type JsonLdValue = string | number | boolean | JsonLd | JsonLdValue[];

function jsonLdScript(jsonLd: JsonLd) {
	const json = JSON.stringify({ '@context': 'https://schema.org', ...jsonLd });

	return {
		type: 'application/ld+json',
		// Text like `</script>` would end the script
		children: json.replaceAll('<', '\\u003c'),
	};
}

/** Title, description, Open Graph, and Twitter tags for a route's `head()`. */
export function seo({
	title,
	titleOnly = false,
	description = SITE_DESCRIPTION,
	path,
	image = DEFAULT_IMAGE,
	type = 'website',
	noindex = false,
	properties = {},
	jsonLd,
}: SeoOptions) {
	const fullTitle =
		title && !titleOnly ? `${title} | ${SITE_NAME}` : (title ?? SITE_NAME);
	const url = new URL(path, SITE_URL).href;
	const imageUrl = new URL(image, SITE_URL).href;
	const text = truncate(description);

	const meta = [
		{ title: fullTitle },
		{ name: 'description', content: text },
		{ property: 'og:site_name', content: SITE_NAME },
		{ property: 'og:type', content: type },
		{ property: 'og:title', content: title ?? SITE_NAME },
		{ property: 'og:description', content: text },
		{ property: 'og:url', content: url },
		{ property: 'og:image', content: imageUrl },
		{ name: 'twitter:card', content: 'summary_large_image' },
		{ name: 'twitter:site', content: TWITTER_HANDLE },
		{ name: 'twitter:title', content: title ?? SITE_NAME },
		{ name: 'twitter:description', content: text },
		{ name: 'twitter:image', content: imageUrl },
	];

	if (noindex) {
		meta.push({ name: 'robots', content: 'noindex, follow' });
	}

	for (const [property, content] of Object.entries(properties)) {
		if (content) meta.push({ property, content });
	}

	return {
		meta,
		links: [{ rel: 'canonical', href: url }],
		scripts: jsonLd ? [jsonLdScript(jsonLd)] : [],
	};
}

/**
 * Plain text of the first paragraph of processed markdown, for pages without
 * a `description` in their frontmatter.
 */
export function excerpt(markdown: string, minLength = 40): string | undefined {
	const paragraph = markdown
		.split(/\n\s*\n/)
		.map((block) => block.trim())
		.find(
			(block) =>
				block && !/^(#|import |export |<|```|\||- |\* |\d+\. |>)/.test(block),
		);

	if (!paragraph) return;

	const text = paragraph
		.replace(/!?\[([^\]]*)\]\((<[^>]*>|[^)]*)\)/g, '$1')
		.replace(/[`*_]/g, '')
		.replace(/\s+/g, ' ')
		.trim();

	// Skip placeholders like `TODO`
	return text.length >= minLength ? text : undefined;
}

/**
 * Description of a configuration type's page, whose own introduction is often
 * a few words, or missing.
 */
export function apiDescription(
	markdown: string,
	type: string,
	product: string,
): string {
	// Text below the first heading describes a property, not the type
	const intro = excerpt(markdown.split(/^## /m)[0], 1);
	const reference = `API reference for the ${type} type in ${product} configuration.`;

	return intro ? `${intro.replace(/\.?$/, '.')} ${reference}` : reference;
}

function truncate(text: string): string {
	if (text.length <= MAX_DESCRIPTION_LENGTH) return text;

	const cut = text.slice(0, MAX_DESCRIPTION_LENGTH - 1);

	return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}
