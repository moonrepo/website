import { createGetUrl } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

export const blogPageSchema = pageSchema.extend({
	title: z.string(),
	/** Lucide icon name */
	icon: z.string().optional(),
	/** URL segment, when it differs from the file name, see `blogSource` */
	slug: z.string().optional(),
	/** publish date, posts are sorted by it */
	date: z.iso.date().or(z.date()).optional(),
	tags: z.array(z.string()).optional(),
	/** keys of the authors passed to `getPosts()` */
	authors: z.array(z.string()).optional(),
	/** cover image URL */
	image: z.string().optional(),
	/** only reachable by its URL, left out of lists, feeds, and search engines */
	unlisted: z.boolean().optional(),
});

export interface BlogAuthor {
	name: string;
	/** role or job title */
	title?: string;
	/** link to profile or website */
	url?: string;
	/** avatar URL */
	image?: string;
}

export interface BlogTag {
	/** as written in the first post using it */
	name: string;
	/** URL segment, see `tagSlug()` */
	slug: string;
	/** URL of the tag page */
	url: string;
}

export interface BlogPost {
	url: string;
	title: string;
	description?: string;
	date?: Date;
	/** cover image URL */
	image?: string;
	tags: BlogTag[];
	authors: BlogAuthor[];
	/** SVG markup of the frontmatter `icon` (a Lucide icon name), see `loadBlogPosts()` */
	icon?: string;
	/** estimated reading time, see `readingMinutes()` */
	minutes?: number;
	/** only reachable by its URL, see `getListedPosts()` */
	unlisted?: boolean;
}

interface BlogPage {
	url: string;
	locale?: string;
	data: z.output<typeof blogPageSchema>;
}

/**
 * URL of blog routes, like `getBlogUrl(['tags'], locale)` for the tags page.
 *
 * With i18n, pass your config to it: `createGetUrl('/blog', i18n)`.
 */
export const getBlogUrl = createGetUrl('/blog');

/** estimated reading time of a text, in minutes */
export function readingMinutes(text: string): number {
	return Math.max(
		1,
		Math.round(text.split(/\s+/).filter(Boolean).length / 200),
	);
}

/** lowercase, whitespace replaced by `-` */
export function tagSlug(tag: string): string {
	return tag.toLowerCase().replace(/\s+/g, '-');
}

/**
 * Posts of blog pages, newest first, undated posts on top.
 *
 * @param authors - authors by their keys in frontmatter, unknown keys are shown as names
 */
export function getPosts(
	pages: BlogPage[],
	authors: Record<string, BlogAuthor> = {},
): BlogPost[] {
	const posts: BlogPost[] = [];

	for (const { url, locale, data } of pages) {
		const post: BlogPost = {
			url,
			title: data.title,
			description: data.description,
			date: data.date === undefined ? undefined : new Date(data.date),
			image: data.image,
			unlisted: data.unlisted,
			tags: [],
			authors: [],
		};

		for (const name of data.tags ?? []) {
			const slug = tagSlug(name);
			post.tags.push({ name, slug, url: getBlogUrl(['tags', slug], locale) });
		}
		for (const id of data.authors ?? [])
			post.authors.push(authors[id] ?? { name: id });
		posts.push(post);
	}

	const now = Date.now();
	return posts.sort(
		(a, b) => (b.date?.getTime() ?? now) - (a.date?.getTime() ?? now),
	);
}

/** posts to show in lists, feeds, and tags */
export function getListedPosts(posts: BlogPost[]): BlogPost[] {
	return posts.filter((post) => !post.unlisted);
}

/**
 * the post of `url`, and the listed posts published right after (`newer`) and
 * before (`older`) it, which an unlisted post doesn't have
 */
export function findPost(
	posts: BlogPost[],
	url: string,
): { post: BlogPost; newer?: BlogPost; older?: BlogPost } | undefined {
	const post = posts.find((item) => item.url === url);
	if (!post) return;
	if (post.unlisted) return { post };

	const listed = getListedPosts(posts);
	const index = listed.indexOf(post);

	return { post, newer: listed[index - 1], older: listed[index + 1] };
}

/** tags of posts with their number of posts, most used first */
export function getTags(posts: BlogPost[]): (BlogTag & { count: number })[] {
	const tags = new Map<string, BlogTag & { count: number }>();

	for (const post of posts) {
		for (const tag of post.tags) {
			const info = tags.get(tag.slug);
			if (info) info.count++;
			else tags.set(tag.slug, { ...tag, count: 1 });
		}
	}

	return Array.from(tags.values()).sort((a, b) => b.count - a.count);
}

// Pages of tags with fewer posts have little to offer over the posts themselves
const MIN_INDEXED_POSTS = 3;

/** whether search engines should index the page of a tag with this many posts */
export function isTagIndexed(count: number): boolean {
	return count >= MIN_INDEXED_POSTS;
}

/** a tag and its posts, `undefined` when no post has it */
export function getTagPosts(posts: BlogPost[], slug: string) {
	const key = decode(slug);
	let tag: BlogTag | undefined;
	const tagged: BlogPost[] = [];

	for (const post of posts) {
		const match = post.tags.find((item) => item.slug === key);
		if (!match) continue;

		tag ??= match;
		tagged.push(post);
	}

	if (tag) return { tag, posts: tagged };
}

/** routers may pass the slug URI encoded */
function decode(slug: string) {
	try {
		return decodeURIComponent(slug);
	} catch {
		return slug;
	}
}
