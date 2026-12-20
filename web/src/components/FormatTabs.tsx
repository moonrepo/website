import { asMarkdown } from 'fumadocs-core/server';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { CodeBlock } from '@/components/CodeBlock';

export interface FileFormat {
	code: string;
	ext: string;
	label: string;
	lang: string;
}

export interface FormatTabsProps {
	/** File name without an extension. */
	file: string;
	formats: FileFormat[];
	groupId: string;
	/** Name of the file regardless of format, like `moon.config`. */
	name: string;
}

/** The same file in multiple formats, with a tab for each. */
export function FormatTabs({ file, formats, groupId, name }: FormatTabsProps) {
	const target = asMarkdown();

	// Code isn't indexed, so the introduction would be a result without content
	if (target === 'search') return null;

	if (target === 'markdown') {
		return (
			<>
				<p>
					<code>{name}</code>, in any one of these formats:
				</p>
				{formats.map(({ code, ext, label, lang }) => (
					// The language is written as-is after the fence, so can include a title
					<pre data-lang={`${lang} title="${file}.${ext}"`} key={label}>
						{code}
					</pre>
				))}
			</>
		);
	}

	return (
		<Tabs groupId={groupId} items={formats.map(({ label }) => label)}>
			{formats.map(({ code, ext, label, lang }) => (
				<Tab key={label} value={label}>
					<CodeBlock
						code={code}
						codeblock={{ title: `${file}.${ext}` }}
						lang={lang}
					/>
				</Tab>
			))}
		</Tabs>
	);
}
