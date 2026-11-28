import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { cn } from '@moonrepo/ui/utils/cn';

export interface StepProps {
	children: React.ReactNode;
	number: number;
	/** Overrides the number badge's classes, like its color. */
	numberClass?: string;
	title: string;
}

export function Step({ children, number, numberClass, title }: StepProps) {
	return (
		<div className="min-w-0">
			<Heading className="flex items-center gap-4" level={3} size="card">
				<span
					className={cn(
						'flex size-[26px] shrink-0 items-center justify-center rounded-[3px] bg-highlight font-bold font-display text-[14px] text-highlight-fg',
						numberClass,
					)}
				>
					{number}
				</span>

				{title}
			</Heading>

			<div className="mt-6">{children}</div>
		</div>
	);
}

export interface StepsBlockProps {
	children: React.ReactNode;
	title: React.ReactNode;
	subtitle: React.ReactNode;
}

export function StepsBlock({ children, title, subtitle }: StepsBlockProps) {
	return (
		<section className="scroll-mt-24 px-6 pt-[60px] pb-16 md:px-12" id="adopt">
			<Heading level={2}>{title}</Heading>

			<Text className="mt-4 max-w-[720px]" tone="muted">
				{subtitle}
			</Text>

			<div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-x-16">
				{children}
			</div>
		</section>
	);
}
