import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { BlueprintGrid } from '@moonrepo/ui/layout/Frame';

export interface HeroBlockProps {
	art?: React.ReactNode;
	logo: React.ReactNode;
	primaryAction: React.ReactNode;
	secondaryAction: React.ReactNode;
	title: React.ReactNode;
	subtitle: React.ReactNode;
	footnote?: React.ReactNode;
	content: React.ReactNode;
}

export function HeroBlock({
	art,
	logo,
	primaryAction,
	secondaryAction,
	title,
	subtitle,
	footnote,
	content,
}: HeroBlockProps) {
	return (
		<section className="relative grid gap-12 px-6 pt-16 pb-16 md:px-12 md:pt-[96px] lg:min-h-[504px] lg:grid-cols-2">
			<BlueprintGrid />
			{art}

			<div className="relative min-w-0">
				{logo}

				<Heading className="mt-6" level={1}>
					{title}
				</Heading>

				<Text className="mt-6" variant="lead">
					{subtitle}
				</Text>

				{footnote && (
					<Text className="mt-3" tone="muted" variant="small">
						{footnote}
					</Text>
				)}

				<div className="mt-8 flex flex-wrap gap-4 md:gap-6">
					{primaryAction}
					{secondaryAction}
				</div>
			</div>

			<div className="relative min-w-0 lg:pt-12">{content}</div>
		</section>
	);
}
