import { describe, expect, it } from 'vitest';
import { findPost, getListedPosts, getPosts } from '../../src/lib/blog';

function createPosts() {
	return getPosts([
		{ url: '/blog/oldest', data: { title: 'Oldest', date: '2026-01-01' } },
		{
			url: '/blog/hidden',
			data: { title: 'Hidden', date: '2026-01-02', unlisted: true },
		},
		{ url: '/blog/newest', data: { title: 'Newest', date: '2026-01-03' } },
	]);
}

describe('getListedPosts', () => {
	it('excludes unlisted posts', () => {
		expect(getListedPosts(createPosts()).map((post) => post.url)).toEqual([
			'/blog/newest',
			'/blog/oldest',
		]);
	});
});

describe('findPost', () => {
	it('finds an unlisted post, without newer and older posts', () => {
		const found = findPost(createPosts(), '/blog/hidden');

		expect(found?.post.title).toBe('Hidden');
		expect(found?.newer).toBeUndefined();
		expect(found?.older).toBeUndefined();
	});

	it('skips unlisted posts when finding newer and older posts', () => {
		expect(findPost(createPosts(), '/blog/oldest')?.newer?.url).toBe(
			'/blog/newest',
		);
		expect(findPost(createPosts(), '/blog/newest')?.older?.url).toBe(
			'/blog/oldest',
		);
	});

	it('returns nothing for an unknown post', () => {
		expect(findPost(createPosts(), '/blog/unknown')).toBeUndefined();
	});
});
