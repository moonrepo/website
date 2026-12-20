import { capsSm } from '@titon/ui/layout/styles';
import { asMarkdown } from 'fumadocs-core/server';
import { cn } from '@/lib/cn';

export type LabelVariant = 'failure' | 'info' | 'success' | 'warning';

const variants: Record<LabelVariant, string> = {
	failure: 'border-error bg-error-10 text-error-dark',
	info: 'border-info bg-info-10 text-info-dark',
	success: 'border-success bg-success-10 text-success-dark',
	warning: 'border-warning bg-warning-10 text-warning-dark',
};

export interface LabelProps {
	className?: string;
	text: string;
	variant?: LabelVariant;
}

/** A small inline badge, like the language support tiers in blog posts. */
export function Label({ className, text, variant }: LabelProps) {
	if (asMarkdown()) {
		return <strong>{text}</strong>;
	}

	return (
		<span
			className={cn(
				capsSm,
				'inline-flex h-6 items-center rounded-[3px] border px-[7px]',
				variant
					? variants[variant]
					: 'border-graphite-700/70 text-graphite-800 dark:border-paper-100 dark:text-paper-50',
				className,
			)}
		>
			{text}
		</span>
	);
}
