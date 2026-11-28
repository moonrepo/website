import { cn } from '@moonrepo/ui/utils/cn';
import { Check } from 'lucide-react';

export function CheckBadge({ className }: { className?: string }) {
	return (
		<span
			className={cn(
				'flex size-[18px] shrink-0 items-center justify-center rounded-[3px] bg-highlight text-highlight-fg',
				className,
			)}
		>
			<Check className="size-3.5 stroke-3" />
		</span>
	);
}
