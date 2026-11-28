import { panel } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';
import { CheckBadge } from '../CheckBadge';

export interface FactsBlockProps {
	/** Overrides the check badges' classes, like their color. */
	badgeClass?: string;
	facts: string[];
}

export function FactsBlock({ badgeClass, facts }: FactsBlockProps) {
	return (
		<section
			className={cn(
				'grid gap-4 px-6 py-8 sm:grid-cols-2 md:px-12 lg:grid-cols-4',
				panel,
			)}
		>
			{facts.map((fact) => (
				<div
					className="flex lg:justify-center items-center gap-3 text-body text-graphite-800 dark:text-paper-50"
					key={fact}
				>
					<CheckBadge className={badgeClass} />
					{fact}
				</div>
			))}
		</section>
	);
}
