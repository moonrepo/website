import {
	DynamicCodeBlock,
	type DynamicCodeblockProps,
} from 'fumadocs-ui/components/dynamic-codeblock.core';
import { highlighter } from '@/utils/highlighter';

export type CodeBlockProps = Omit<DynamicCodeblockProps, 'highlighter'>;

export function CodeBlock({ code, ...props }: CodeBlockProps) {
	return (
		<DynamicCodeBlock
			code={code.trimEnd()}
			highlighter={highlighter}
			{...props}
		/>
	);
}
