import { SITE_URL } from '@/lib/meta';
import { escapeXml } from '@/lib/rss';

export interface SitemapPage {
	/** path of the page, like `/moon/docs/task` */
	path: string;
	lastModified?: Date | string;
}

/** XML sitemap of pages, for search engines. */
export function renderSitemap(pages: SitemapPage[]): string {
	const urls = pages.map(({ path, lastModified }) => {
		const loc = escapeXml(new URL(path, SITE_URL).href);
		const lastmod =
			lastModified &&
			`<lastmod>${new Date(lastModified).toISOString().slice(0, 10)}</lastmod>`;

		return `<url><loc>${loc}</loc>${lastmod ?? ''}</url>`;
	});

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
	].join('\n');
}
