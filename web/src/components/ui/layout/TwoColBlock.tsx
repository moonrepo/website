import { dashed } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

export interface TwoColBlockProps {
	left: React.ReactNode;
	id?: string;
	reversed?: boolean;
	right: React.ReactNode;
}

export function TwoColBlock({ id, left, reversed, right }: TwoColBlockProps) {
	return (
		<section className="relative grid lg:grid-cols-2" id={id}>
			<div
				className={cn(
					'hidden lg:absolute lg:inset-y-0 lg:left-1/2 lg:block lg:border-l',
					dashed,
				)}
			/>
			<div
				className={cn(
					'min-w-0 px-6 pt-12 pb-12 md:px-12',
					reversed && 'lg:order-last',
				)}
			>
				{left}
			</div>

			<div
				className={cn(
					'flex min-w-0 items-center border-t px-6 py-12 text-code md:px-12 lg:border-t-0',
					dashed,
				)}
			>
				{right}
			</div>
		</section>
	);
}
