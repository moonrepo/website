import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { ANALYTICS_SCRIPT } from '../../src/lib/analytics';

function run(hostname: string, times = 1) {
	const scripts: { async?: boolean; src?: string }[] = [];
	const window: { dataLayer?: object[] } = {};

	for (let i = 0; i < times; i += 1) {
		runInNewContext(ANALYTICS_SCRIPT, {
			document: {
				createElement: () => ({}),
				head: { append: (script: object) => scripts.push(script) },
			},
			location: { hostname },
			window,
		});
	}

	return { dataLayer: window.dataLayer, scripts };
}

describe('ANALYTICS_SCRIPT', () => {
	it('starts Tag Manager on the live site', () => {
		const { dataLayer, scripts } = run('titon.dev');

		expect(dataLayer).toEqual([
			{ 'gtm.start': expect.any(Number), event: 'gtm.js' },
		]);
		expect(scripts).toEqual([
			{
				async: true,
				src: expect.stringMatching(
					/^https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=GTM-\w+$/,
				),
			},
		]);
	});

	it('only loads once', () => {
		const { dataLayer, scripts } = run('titon.dev', 2);

		expect(dataLayer).toHaveLength(1);
		expect(scripts).toHaveLength(1);
	});

	it("doesn't load on other hosts", () => {
		expect(run('localhost')).toEqual({ dataLayer: undefined, scripts: [] });
	});
});
