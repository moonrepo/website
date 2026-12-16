import { Heading } from '@moonrepo/ui/components/Heading';
import { Text } from '@moonrepo/ui/components/Text';
import { icon, panel } from '@moonrepo/ui/layout/styles';
import { cn } from '@moonrepo/ui/utils/cn';

export interface GridBlockProps {
	alternate?: boolean;
	/**
	 * Overrides the classes of the icons and highlighted titles, like their color.
	 * Include a `dark:` variant to override dark mode too, like `text-yc dark:text-yc`.
	 */
	iconClass?: string;
	items: {
		title: string;
		body: React.ReactNode;
		icon?: React.ReactNode;
	}[];
	wrap?: boolean;
}

export function GridBlock({
	alternate,
	iconClass,
	items,
	wrap,
}: GridBlockProps) {
	const sectionClass = wrap
		? 'grid md:grid-cols-2 lg:grid-cols-3'
		: 'grid md:grid-cols-3';

	return (
		<section className={sectionClass}>
			{items.map((item, i) => {
				const highlight = alternate ? i % 2 !== 0 : false;
				const itemClass = wrap
					? [
							i > 0 && 'border-t',
							'md:border-t-0',
							i % 2 === 1 && 'md:border-l',
							i >= 2 && 'md:border-t',
							'lg:border-l-0 lg:border-t-0',
							i % 3 !== 0 && 'lg:border-l',
							i >= 3 && 'lg:border-t',
						]
					: [i > 0 && 'border-t md:border-l', 'md:border-t-0'];

				return (
					<div
						className={cn(
							'px-6 py-10 md:px-12 border-dashed border-olive',
							...itemClass,
							highlight && panel,
						)}
						key={item.title}
					>
						<Heading
							className={cn(
								'flex items-center gap-4',
								highlight && [icon, iconClass],
							)}
							level={3}
							size="card"
						>
							{item.icon && (
								<span className={cn('[&_svg]:size-6', icon, iconClass)}>
									{item.icon}
								</span>
							)}
							{item.title}
						</Heading>

						{/* The body can be a list, which isn't allowed in a `p` */}
						<Text
							as="div"
							className="mt-4"
							tone={highlight ? 'default' : 'muted'}
						>
							{item.body}
						</Text>
					</div>
				);
			})}
		</section>
	);
}
