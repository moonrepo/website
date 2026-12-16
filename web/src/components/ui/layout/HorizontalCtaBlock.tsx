import { Heading } from '@titon/ui/components/Heading';
import { Text } from '@titon/ui/components/Text';
import { panel } from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';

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
