import { Heading } from '@titon/ui/components/Heading';
import { panel } from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';

export function HeadingBlock({
	id,
	title,
}: {
	/** Anchor to link to, like `#tools`. */
	id?: string;
	title: React.ReactNode;
}) {
	return (
		<div
			className={cn('scroll-mt-24 px-6 py-[52px] text-center', panel)}
			id={id}
		>
			<Heading level={2}>{title}</Heading>
		</div>
	);
}
