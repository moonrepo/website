import { cn } from '@moonrepo/ui/utils/cn';
import { Check } from 'lucide-react';

export function CheckBadge({ className }: { className?: string }) {
	return (
		<span
			className={cn(
				'flex size-[18px] shrink-0 items-center justify-center rounded-[3px] bg-moon text-paper-50 dark:bg-moon-400 dark:text-graphite-800',
				className,
			)}
		>
			<Check className="size-3.5 stroke-3" />
		</span>
	);
}
