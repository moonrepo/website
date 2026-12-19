import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import defaultComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/Callout';
import { Card, Cards } from '@/components/Cards';
// import { ConfigTabs } from '@/components/ConfigTabs';

export function getMdxComponents(components?: MDXComponents): MDXComponents {
	return {
		...defaultComponents,
		Callout,
		Card,
		Cards,
		// ConfigTabs,
		// Provided here instead of imported by pages, as the search index calls
		// imported components to render them, and `Folder` calls hooks
		File,
		Files,
		Folder,
		TypeTable,
		...components,
	};
}
