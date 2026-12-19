// Validates links in MDX content: https://www.fumadocs.dev/docs/integrations/validate-links
//
// Content collections are compiled by a Vite plugin, so the sources are loaded
// through a minimal Vite server instead of Node directly.

import { fumadocsMdx } from 'fumadocs-mdx/vite';
import {
	type FileObject,
	printErrors,
	type ScanResult,
	scanURLs,
	validateFiles,
} from 'next-validate-link';
import { createServer } from 'vite';
import { REDIRECTS } from '../src/lib/redirects.ts';

type Sources = typeof import('../src/lib/source');
type AnySource =
	| Sources['blogSource']
	| Sources['productSources'][keyof Sources['productSources']];
type AnyPage = AnySource['$inferPage'];

const server = await createServer({
	configFile: false,
	appType: 'custom',
	logLevel: 'warn',
	server: { middlewareMode: true, hmr: false, ws: false },
	plugins: [fumadocsMdx()],
	resolve: { tsconfigPaths: true },
});

try {
	const { blogSource, productSources } = (await server.ssrLoadModule(
		'/src/lib/source.ts',
	)) as Sources;

	const products = Object.entries(productSources);

	// Keys are the dynamic routes in `src/routes`
	const scanned = await scanURLs({
		preset: 'tanstack-start',
		populate: {
			'[product]': products.map(([product]) => ({ value: { product } })),
			'[product]/_docs/[[..._splat]]': await Promise.all(
				products.flatMap(([product, source]) =>
					source.getPages().map(async (page) => ({
						value: { product, _splat: page.slugs },
						hashes: await getHeadings(page),
					})),
				),
			),
			'blog/[[..._splat]]': await Promise.all(
				blogSource.getPages().map(async (page) => ({
					value: { _splat: page.slugs },
					hashes: await getHeadings(page),
				})),
			),
		},
	});

	// Pathless layout routes, like `_docs`, are scanned but not part of the URL
	scanned.urls = new Map(
		[...scanned.urls].map(([url, meta]) => [url.replace('/_docs', ''), meta]),
	);

	const sources: AnySource[] = [
		blogSource,
		...products.map(([, source]) => source),
	];

	const files = await Promise.all(
		sources.flatMap((source) => source.getPages().map(getFile)),
	);

	// Redirect targets aren't linked from content, so check them separately
	const brokenRedirects = Object.entries(REDIRECTS).filter(
		([, to]) => !isScanned(scanned, to),
	);

	for (const [from, to] of brokenRedirects) {
		console.error(`Redirect from ${from} to ${to} doesn't match a page`);
	}

	if (brokenRedirects.length > 0) {
		process.exitCode = 1;
	}

	printErrors(
		await validateFiles(files, {
			scanned,
			markdown: {
				components: {
					Card: { attributes: ['href'] },
				},
			},
			// Links are relative file paths, like `./task.mdx`
			checkRelativePaths: 'as-url',
		}),
		true,
	);

	console.log(
		`Validated links in ${files.length} files, and ${Object.keys(REDIRECTS).length} redirects`,
	);
} finally {
	await server.close();
}

function isScanned(scanned: ScanResult, href: string): boolean {
	const [path, hash] = href.split('#');
	const meta =
		scanned.urls.get(path) ??
		scanned.fallbackUrls.find((fallback) => fallback.url.test(path))?.meta;

	return meta !== undefined && (!hash || !!meta.hashes?.includes(hash));
}

async function getHeadings(page: AnyPage): Promise<string[]> {
	const { toc } = await page.data.load();

	return toc.map((item) => item.url.slice(1));
}

async function getFile(page: AnyPage): Promise<FileObject> {
	return {
		path: page.data.info.fullPath,
		content: await page.data.getText('raw'),
		url: page.url,
		data: page.data,
	};
}
