import { describe, expect, it } from 'vitest';
import { type HastNode, packHast, unpackHast } from '../../src/lib/hast';

describe('packHast', () => {
	it('restores the tree', () => {
		const root: HastNode = {
			type: 'root',
			children: [
				{
					type: 'element',
					tagName: 'p',
					properties: {},
					children: [
						{ type: 'text', value: 'Run ' },
						{
							type: 'element',
							tagName: 'code',
							properties: { className: ['a', 'b'] },
							children: [{ type: 'text', value: 'moon "ci"' }],
						},
						{ type: 'element', tagName: 'br', properties: {}, children: [] },
					],
				},
				{ type: 'text', value: '\n' },
			],
		};

		expect(unpackHast(packHast(root))).toEqual(root);
	});

	it('leaves out comments and positions', () => {
		const packed = packHast({
			type: 'root',
			position: {},
			children: [{ type: 'comment', value: 'hidden' }],
		} as HastNode);

		expect(packed).toBe('[]');
	});
});
