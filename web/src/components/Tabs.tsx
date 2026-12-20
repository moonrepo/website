import { asMarkdown } from 'fumadocs-core/server';
import {
	Tabs as BaseTabs,
	type TabProps,
	type TabsProps,
} from 'fumadocs-ui/components/tabs';
import { Children, isValidElement } from 'react';

export { Tab } from 'fumadocs-ui/components/tabs';

/** Fumadocs' `Tabs`, with the label of each tab above its content in Markdown. */
export function Tabs(props: TabsProps) {
	if (asMarkdown()) {
		return Children.toArray(props.children)
			.filter((child) => isValidElement<TabProps>(child))
			.map(({ key, props: tab }, index) => (
				<div key={key}>
					<p>
						<strong>{tab.value ?? props.items?.[index]}</strong>
					</p>
					{tab.children}
				</div>
			));
	}

	return <BaseTabs {...props} />;
}
