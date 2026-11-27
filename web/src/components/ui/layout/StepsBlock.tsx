import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';

export interface StepProps {
	children: React.ReactNode;
	number: number;
	title: string;
}

export function Step({ children, number, title }: StepProps) {
	return (
		<div className="min-w-0">
			<Heading className="flex items-center gap-4" level={3} size="card">
				<span className="flex size-[26px] shrink-0 items-center justify-center rounded-[3px] bg-moon font-bold font-display text-[14px] text-paper-50 dark:bg-moon-400 dark:text-graphite-800">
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
