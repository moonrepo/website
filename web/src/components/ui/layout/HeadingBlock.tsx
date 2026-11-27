import { Heading } from '@moonrepo/ui/components/Heading';
import { panel } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

export function HeadingBlock({ title }: { title: React.ReactNode }) {
	return (
		<div className={cn('px-6 py-[52px] text-center', panel)}>
			<Heading level={2}>{title}</Heading>
		</div>
	);
}
