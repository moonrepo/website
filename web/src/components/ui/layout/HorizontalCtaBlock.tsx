import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { panel } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

export interface HorizontalCtaBlockProps {
	title: React.ReactNode;
	subtitle: React.ReactNode;
	primaryAction: React.ReactNode;
	secondaryAction?: React.ReactNode;
}

export function HorizontalCtaBlock({
	title,
	subtitle,
	primaryAction,
	secondaryAction,
}: HorizontalCtaBlockProps) {
	return (
		<section
			className={cn(
				'flex flex-col gap-10 px-6 py-16 md:px-12 lg:flex-row lg:items-center lg:justify-between',
				panel,
			)}
		>
			<div className="lg:max-w-[640px]">
				<Heading level={2}>{title}</Heading>
				<Text className="mt-4" tone="muted">
					{subtitle}
				</Text>
			</div>

			<div className="flex flex-wrap gap-4 md:gap-6">
				{primaryAction}
				{secondaryAction}
			</div>
		</section>
	);
}
