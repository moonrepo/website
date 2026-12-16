import { defineConfig } from 'vitest/config';

// Separate from `vite.config.ts`, as tests can't import npm packages with the
// app's plugins enabled, and don't need them
export default defineConfig({
	resolve: {
		tsconfigPaths: true,
	},
});
