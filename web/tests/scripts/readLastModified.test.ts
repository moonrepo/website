import { describe, expect, it } from 'vitest';
import { parseLog } from '../../scripts/readLastModified';

describe('parseLog', () => {
	it('uses the newest commit of each content file', () => {
		const log = [
			'\x002026-12-02T00:00:00Z\n\nweb/content/moon/docs/a.mdx\nweb/src/x.ts\n',
			'\x002026-12-01T00:00:00Z\n\nweb/content/moon/docs/a.mdx\nweb/content/moon/docs/b.mdx\n',
		].join('');

		expect(parseLog(log)).toEqual({
			'moon/docs/a.mdx': '2026-12-02T00:00:00Z',
			'moon/docs/b.mdx': '2026-12-01T00:00:00Z',
		});
	});
});
