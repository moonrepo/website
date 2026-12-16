import { describe, expect, it } from 'vitest';
import { renderSitemap } from '../../src/lib/sitemap';

describe('renderSitemap', () => {
	it('lists pages with full URLs', () => {
		expect(
			renderSitemap([
				{ path: '/' },
				{ path: '/blog/moon-v2.6', lastModified: '2026-10-05' },
			]),
		).toBe(
			`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://moonrepo.dev/</loc></url>
<url><loc>https://moonrepo.dev/blog/moon-v2.6</loc><lastmod>2026-10-05</lastmod></url>
</urlset>`,
		);
	});

	it('escapes URLs', () => {
		expect(renderSitemap([{ path: '/blog/tags/a&b' }])).toContain(
			'<loc>https://moonrepo.dev/blog/tags/a&amp;b</loc>',
		);
	});
});
