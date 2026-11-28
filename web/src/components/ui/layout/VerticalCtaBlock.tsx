import { Heading } from '@moonrepo/ui/components/Heading';
import { BlueprintGrid } from '@moonrepo/ui/layout/Frame';

export interface VerticalCtaBlockProps {
	title: React.ReactNode;
	content: React.ReactNode;
	primaryAction: React.ReactNode;
	secondaryAction?: React.ReactNode;
}

export function VerticalCtaBlock({
	title,
	content,
	primaryAction,
	secondaryAction,
}: VerticalCtaBlockProps) {
	return (
		<section className="relative flex flex-col items-center px-6 pt-[60px] pb-[52px] text-center md:px-12">
			<BlueprintGrid />

			<Heading className="relative" level={2}>
				{title}
			</Heading>

			<div className="relative mt-10 w-full max-w-[576px] text-left">
				{content}
			</div>

			<div className="relative mt-10 flex flex-wrap justify-center gap-4 md:gap-6">
				{primaryAction}
				{secondaryAction}
			</div>
		</section>
	);
}
