import { defineCollections, defineDocs } from 'fumadocs-mdx/macro';
import { blogPageSchema } from '@/lib/blog';

// Separate from `source.ts`, as the browser runs this module to load pages.
//
// Collections are compiled by a macro, so each must be a top-level constant
// with inline options, instead of created by a shared function.

// Each product has its own collection, containing `docs` and `api` sections
const moon = defineDocs({ dir: 'content/moon' });

const proto = defineDocs({ dir: 'content/proto' });

const schematic = defineDocs({ dir: 'content/schematic' });

const wasm = defineDocs({ dir: 'content/wasm' });

export const productCollections = { moon, proto, schematic, wasm };

/** Compiled content of a product's pages, for rendering them in components. */
export const productClients = {
	moon: moon.client(),
	proto: proto.client(),
	schematic: schematic.client(),
	wasm: wasm.client(),
};

export const blogCollection = defineCollections({
	type: 'doc',
	dir: 'content/blog',
	schema: blogPageSchema,
});

/** Compiled content of blog posts, for rendering them in components. */
export const blogClient = blogCollection.client();
