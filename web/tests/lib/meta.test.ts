import { describe, expect, it } from 'vitest';
import { apiDescription, seo } from '../../src/lib/meta';

describe('seo', () => {
	it('appends the site name to titles, unless they include it', () => {
		expect(seo({ path: '/', title: 'Blog' }).meta).toContainEqual({
			title: 'Blog | Titon',
		});
		expect(
			seo({ path: '/', title: 'Titon tools', titleOnly: true }).meta,
		).toContainEqual({ title: 'Titon tools' });
	});

	it('follows links of pages that are not indexed', () => {
		expect(seo({ noindex: true, path: '/' }).meta).toContainEqual({
			name: 'robots',
			content: 'noindex, follow',
		});
	});
});

describe('apiDescription', () => {
	it('includes the introduction of the type', () => {
		expect(
			apiDescription(
				'The scope of a dependency.\n\n## Variants\n\nOther text',
				'DependencyScope',
				'Moon',
			),
		).toBe(
			'The scope of a dependency. API reference for the DependencyScope type in Moon configuration.',
		);
	});

	it('ignores text below the first heading', () => {
		expect(
			apiDescription('## Properties\n\nSome property.', 'Id', 'Moon'),
		).toBe('API reference for the Id type in Moon configuration.');
	});
});
