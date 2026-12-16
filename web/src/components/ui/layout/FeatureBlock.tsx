import { Heading } from '@titon/ui/components/Heading';
import { Text } from '@titon/ui/components/Text';
import { link } from '@titon/ui/layout/styles';
import { cn } from '@titon/ui/utils/cn';
import { ArrowRight } from 'lucide-react';
import { CheckBadge } from '@/components/ui/CheckBadge';
import { TwoColBlock } from './TwoColBlock';

export interface FeatureBlockProps {
	/** Overrides the bullet check badges' classes, like their color. */
	badgeClass?: string;
	subtitle: React.ReactNode;
	bullets: React.ReactNode[];
	eyebrow: string;
	figure: React.ReactNode;
	id?: string;
	linkHref: string;
	linkLabel: string;
	reversed?: boolean;
	title: React.ReactNode;
}

export function FeatureBlock({
	badgeClass,
	subtitle,
	bullets,
	eyebrow,
	figure,
	linkHref,
	id,
	linkLabel,
	reversed,
	title,
}: FeatureBlockProps) {
	return (
		<TwoColBlock
			id={id}
			left={
				<>
					<Text tone="accent" variant="tech">
						{eyebrow}
					</Text>
					<Heading className="mt-4" level={2} size="subtitle">
						{title}
					</Heading>
					<Text className="mt-6" tone="muted">
						{subtitle}
					</Text>
					<ul className="mt-8 space-y-4">
						{bullets.map((bullet, i) => (
							<li
								className="flex gap-3 text-body-sm text-graphite-800 dark:text-paper-50"
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								key={i}
							>
								<CheckBadge className={cn('mt-[3px]', badgeClass)} />
								<span>{bullet}</span>
							</li>
						))}
					</ul>
					<a
						className={cn(
							link,
							'mt-8 inline-flex items-center gap-2 text-body-sm text-olive dark:text-tangerine',
						)}
						href={linkHref}
					>
						{linkLabel}
						<ArrowRight className="size-4" />
					</a>
				</>
			}
			reversed={reversed}
			right={figure}
		/>
	);
}
