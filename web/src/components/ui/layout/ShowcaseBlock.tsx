import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { muted, panel, tech } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

export interface ShowcaseBlockProps {
	title: React.ReactNode;
	subtitle: React.ReactNode;
	footnote?: React.ReactNode;
	action?: React.ReactNode;
	items: { icon?: React.ReactNode; label: React.ReactNode }[];
}

export function ShowcaseBlock({
	title,
	subtitle,
	footnote,
	action,
	items,
}: ShowcaseBlockProps) {
	return (
		<section
			className={cn(
				'flex flex-col gap-12 px-6 py-16 md:px-12 lg:flex-row lg:items-center lg:justify-between',
				panel,
			)}
		>
			<div className="lg:max-w-[520px]">
				<Heading level={2}>{title}</Heading>

				<Text className="mt-4" tone="muted">
					{subtitle}
				</Text>

				{footnote && (
					<Text className="mt-4" tone="muted">
						{footnote}
					</Text>
				)}

				<div className="mt-8">{action}</div>
			</div>

			<div className="grid grid-cols-3 overflow-hidden rounded-[10px] border border-taupe border-dashed bg-paper-200 lg:w-[600px] dark:border-graphite-500 dark:bg-graphite-surface">
				{items.map((item, i) => (
					<div
						className={cn(
							'flex h-[136px] flex-col items-center justify-center gap-4 border-taupe border-dashed dark:border-graphite-500',
							i % 3 !== 0 && 'border-l',
							i >= 3 && 'border-t',
						)}
						key={typeof item.label === 'string' ? item.label : i}
					>
						{item.icon && (
							<div className="size-12 text-graphite-800 dark:text-paper-100">
								{item.icon}
							</div>
						)}

						<div className={cn(tech, muted)}>{item.label}</div>
					</div>
				))}
			</div>
		</section>
	);
}
