/** a serializable hast node */
export interface HastNode {
	children?: HastNode[];
	properties?: Record<
		string,
		boolean | number | string | (number | string)[] | null | undefined
	>;
	tagName?: string;
	type: string;
	value?: string;
}

// A text, or an element as its tag, properties (`0` without any), and children
type PackedNode =
	| string
	| [tagName: string, properties: HastNode['properties'] | 0, ...PackedNode[]];

function packNode(node: HastNode): PackedNode[] {
	if (node.type === 'text') return [node.value ?? ''];

	// Comments and raw HTML aren't rendered
	if (node.type !== 'element' || !node.tagName) return [];

	const { children = [], properties = {}, tagName } = node;

	return [
		[
			tagName,
			Object.keys(properties).length > 0 ? properties : 0,
			...children.flatMap(packNode),
		],
	];
}

function unpackNode(node: PackedNode): HastNode {
	if (typeof node === 'string') return { type: 'text', value: node };

	const [tagName, properties, ...children] = node;

	return {
		type: 'element',
		tagName,
		properties: properties || {},
		children: children.map(unpackNode),
	};
}

/**
 * Packs a hast tree into a string, to send it to the client. The router's
 * serialization of the tree itself is several times larger than its HTML, as it
 * repeats the keys of every node, and tracks a reference to every object.
 */
export function packHast(root: HastNode): string {
	return JSON.stringify((root.children ?? []).flatMap(packNode));
}

export function unpackHast(packed: string): HastNode {
	const children: PackedNode[] = JSON.parse(packed);

	return { type: 'root', children: children.map(unpackNode) };
}
