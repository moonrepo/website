import { liteClient } from 'algoliasearch/lite';
import { useDocsSearch } from 'fumadocs-core/search/client';
import {
	SearchDialog,
	SearchDialogClose,
	SearchDialogContent,
	SearchDialogFooter,
	SearchDialogHeader,
	SearchDialogIcon,
	SearchDialogInput,
	SearchDialogList,
	SearchDialogOverlay,
	type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { type CrawlerHit, toSearchResults } from '@/lib/algolia';

const appId = 'L7K09910UK';
const apiKey = 'e72680d39ab840b7086a13402765df6e';
const algolia = liteClient(appId, apiKey);

// The index is filled by the Algolia crawler, so its records don't have the
// format that Fumadocs' own Algolia client expects
const client = {
	async search(query: string) {
		const { results } = await algolia.searchForHits<CrawlerHit>({
			requests: [
				{
					indexName: 'titon',
					query,
					hitsPerPage: 20,
					attributesToRetrieve: ['hierarchy', 'type', 'url'],
					attributesToHighlight: [],
					attributesToSnippet: ['content:25'],
				},
			],
		});

		return toSearchResults(results[0].hits);
	},
};

export default function CustomSearchDialog(props: SharedProps) {
	const { search, setSearch, query } = useDocsSearch({ client });

	return (
		<SearchDialog
			isLoading={query.isLoading}
			onSearchChange={setSearch}
			search={search}
			{...props}
		>
			<SearchDialogOverlay />
			<SearchDialogContent>
				<SearchDialogHeader>
					<SearchDialogIcon />
					<SearchDialogInput />
					<SearchDialogClose />
				</SearchDialogHeader>
				<SearchDialogList items={query.data !== 'empty' ? query.data : null} />
				<SearchDialogFooter>
					<a
						className="ms-auto text-xs text-fd-muted-foreground"
						href="https://algolia.com"
						rel="noreferrer noopener"
					>
						Search powered by Algolia
					</a>
				</SearchDialogFooter>
			</SearchDialogContent>
		</SearchDialog>
	);
}
