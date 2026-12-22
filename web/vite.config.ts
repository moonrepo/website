import tailwindCss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';
import { readLastModified } from './scripts/readLastModified.ts';
import * as sourceConfig from './source.config.ts';
import { CHANGELOG_REPOS } from './src/lib/products.ts';
import { REDIRECTS } from './src/lib/redirects.ts';
import { BLOG_FEED_PATH } from './src/lib/rss.ts';

const fumadocsDeps = ['fumadocs-core', 'fumadocs-ui'];

function normalizePath(path: string): string {
	return path.replace(/[?#].*$/, '').replace(/(.)\/$/, '$1');
}

// The prerender crawler dedupes pages by their exact path, so variants like
// `/page`, `/page/`, and `/page#heading` are rendered concurrently into the
// same `page/index.html`, which can leave it empty. Only render the first.
const prerenderedPaths = new Set<string>();

function isFirstPrerender(page: { path: string }): boolean {
	const outputPath = normalizePath(page.path);

	if (prerenderedPaths.has(outputPath)) {
		return false;
	}

	prerenderedPaths.add(outputPath);

	return true;
}

export default defineConfig({
	server: {
		port: 3000,
	},
	plugins: [
		// Loading the config itself, Fumadocs applies `resolve.noExternal` to it, and
		// bundles a second `fumadocs-core`. Edits to the Markdown of pages, like in
		// `remarkRelativeLinks.ts`, would be lost, as they're stored in the module.
		fumadocsMdx({ forcedConfig: { ...sourceConfig } }),
		tailwindCss(),
		tanstackStart({
			// Changelogs and the blog feed aren't linked from content, so the
			// crawler needs a start, and follows changelog pagination from there
			pages: [
				...Object.keys(CHANGELOG_REPOS).map((product) => ({
					path: `/${product}/changelog`,
				})),
				{ path: BLOG_FEED_PATH },
			],
			prerender: {
				enabled: true,
				filter: isFirstPrerender,
			},
		}),
		nitro({
			routeRules: Object.fromEntries(
				Object.entries(REDIRECTS).map(([from, to]) => [
					from,
					{ redirect: { to, status: 301 } },
				]),
			),
		}),
		react(),
	],
	resolve: {
		noExternal: fumadocsDeps,
		tsconfigPaths: true,
	},
	define: {
		LAST_MODIFIED: JSON.stringify(readLastModified()),
	},
	build: {
		rolldownOptions: {
			checks: {
				// Dependencies mark modules with `"use client"` for React Server
				// Components, which don't apply to this app and are safely ignored
				moduleLevelDirective: false,
			},
		},
	},
	// optimizeDeps: {
	// 	include: ['style-to-js', 'hast-util-to-jsx-runtime'],
	// 	exclude: fumadocsDeps,
	// },
});
