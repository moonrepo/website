import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { ANALYTICS_SCRIPT } from '../../src/lib/analytics';

function run(hostname: string, times = 1) {
	const scripts: { async?: boolean; src?: string }[] = [];
	const window: Record<string, unknown> & { dataLayer?: ArrayLike<unknown>[] } =
		{
			Date,
			document: {
				createElement: () => ({}),
				head: { append: (script: object) => scripts.push(script) },
			},
			location: { hostname },
		};

	window.window = window;

	for (let i = 0; i < times; i += 1) {
		runInNewContext(ANALYTICS_SCRIPT, window);
	}

	return {
		commands: window.dataLayer?.map((args) => Array.from(args)),
		scripts,
	};
}

describe('ANALYTICS_SCRIPT', () => {
	it('starts Tag Manager on the live site, with only Google tags', () => {
		const { commands, scripts } = run('titon.dev');

		expect(commands).toEqual([['js', expect.any(Date)]]);
		expect(scripts).toEqual([
			{
				async: true,
				src: expect.stringMatching(
					/^https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=G-\w+$/,
				),
			},
		]);
	});

	it('only loads once', () => {
		const { commands, scripts } = run('titon.dev', 2);

		expect(commands).toHaveLength(1);
		expect(scripts).toHaveLength(1);
	});

	it("doesn't load on other hosts", () => {
		expect(run('localhost')).toEqual({ commands: undefined, scripts: [] });
	});
});
