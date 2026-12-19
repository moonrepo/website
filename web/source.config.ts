import { defineConfig } from 'fumadocs-mdx/config';
import {
	createFileSystemGeneratorCache,
	createGenerator,
	remarkAutoTypeTable,
} from 'fumadocs-typescript';
import { remarkRelativeLinks } from './src/lib/remarkRelativeLinks.ts';

const generator = createGenerator({
	cache: createFileSystemGeneratorCache('node_modules/.fuma/typescript'),
});

// Options of every collection, which are defined in `src/lib/collections.ts`
export default defineConfig({
	mdxOptions: {
		remarkPlugins: [remarkRelativeLinks, [remarkAutoTypeTable, { generator }]],
	},
});
