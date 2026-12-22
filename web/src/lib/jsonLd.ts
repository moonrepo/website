import type { BlogPost } from '@/lib/blog';
import { DEFAULT_IMAGE, type JsonLd, SITE_NAME, SITE_URL } from '@/lib/meta';
import { GITHUB_URL, X_URL } from '@/lib/site';

// The name before the rebrand, so that searches for it still find the site
const FORMER_NAME = 'moonrepo';

const ORGANIZATION: JsonLd = {
	'@type': 'Organization',
	'@id': `${SITE_URL}/#organization`,
	name: SITE_NAME,
	alternateName: FORMER_NAME,
	legalName: 'Titon Tech, LLC',
	url: `${SITE_URL}/`,
	logo: absolute('/apple-touch-icon.png'),
	sameAs: [GITHUB_URL, X_URL],
};

function absolute(path: string): string {
	return new URL(path, SITE_URL).href;
}

/** The site and the company behind it, for the homepage. */
export function siteJsonLd(): JsonLd {
	return {
		'@graph': [
			ORGANIZATION,
			{
				'@type': 'WebSite',
				'@id': `${SITE_URL}/#website`,
				name: SITE_NAME,
				alternateName: FORMER_NAME,
				url: `${SITE_URL}/`,
				publisher: { '@id': `${SITE_URL}/#organization` },
			},
		],
	};
}

export function blogPostJsonLd(post: BlogPost): JsonLd {
	const url = absolute(post.url);

	return {
		'@type': 'BlogPosting',
		headline: post.title,
		...(post.description && { description: post.description }),
		...(post.date && { datePublished: new Date(post.date).toISOString() }),
		image: absolute(post.image ?? DEFAULT_IMAGE),
		url,
		mainEntityOfPage: url,
		author: post.authors.map((author) => ({
			'@type': 'Person',
			name: author.name,
			...(author.url && { url: author.url }),
		})),
		publisher: ORGANIZATION,
	};
}

/** Where a page is in the site, from its product to the page itself. */
export function breadcrumbsJsonLd(
	breadcrumbs: { name: string; path: string }[],
): JsonLd {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: breadcrumbs.map(({ name, path }, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name,
			item: absolute(path),
		})),
	};
}
