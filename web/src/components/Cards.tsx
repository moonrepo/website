import { asMarkdown } from 'fumadocs-core/server';
import {
	Card as BaseCard,
	Cards as BaseCards,
	type CardProps,
} from 'fumadocs-ui/components/card';
import type { ComponentProps } from 'react';

/** Fumadocs' `Cards`, as a list of links in Markdown. */
export function Cards(props: ComponentProps<typeof BaseCards>) {
	if (asMarkdown()) {
		return <ul>{props.children}</ul>;
	}

	return <BaseCards {...props} />;
}

export function Card(props: CardProps) {
	if (asMarkdown()) {
		const { children, description = children, href, title } = props;

		return (
			<li>
				{href ? <a href={href}>{title}</a> : title}
				{description && <> - {description}</>}
			</li>
		);
	}

	return <BaseCard {...props} />;
}
