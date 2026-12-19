import { renderToMarkdown } from 'fumadocs-core/server';
import { describe, expect, it } from 'vitest';
import { Callout } from '../../src/components/Callout';
import { Card, Cards } from '../../src/components/Cards';
import { ConfigTabs } from '../../src/components/ConfigTabs';
import { Label } from '../../src/components/Label';
import { SchemaTabs } from '../../src/components/proto/SchemaTabs';
import { Tab, Tabs } from '../../src/components/Tabs';
import { TypeLabel } from '../../src/components/TypeLabel';
import { VersionLabel } from '../../src/components/VersionLabel';

describe('ConfigTabs', () => {
	const element = (
		<ConfigTabs
			comments={{ sources: 'Map of IDs' }}
			config={{ projects: { sources: { root: '.' } } }}
			file=".moon/workspace"
		/>
	);

	it('writes every format', async () => {
		const markdown = await renderToMarkdown(element);

		expect(markdown).toMatch(
			/^`\.moon\/workspace\.config`, in any one of these formats:\n\n```yaml/,
		);
		expect(markdown.match(/^```\w+ .+$/gm)).toEqual([
			'```yaml title=".moon/workspace.yml"',
			'```json title=".moon/workspace.json"',
			'```toml title=".moon/workspace.toml"',
			'```hcl title=".moon/workspace.hcl"',
			'```pkl title=".moon/workspace.pkl"',
		]);
	});

	it('keeps indentation and comments', async () => {
		expect(await renderToMarkdown(element)).toContain(
			[
				'```yaml title=".moon/workspace.yml"',
				'projects:',
				'  # Map of IDs',
				'  sources:',
				"    root: '.'",
				'```',
			].join('\n'),
		);
	});

	it("isn't indexed for search", async () => {
		expect(await renderToMarkdown(element, { target: 'search' })).toBe('');
	});
});

describe('SchemaTabs', () => {
	it('writes every format, with the casing of each', async () => {
		const markdown = await renderToMarkdown(
			<SchemaTabs config={{ shimEnvVars: { A: 'b' } }} format="v1" />,
		);

		expect(markdown).toContain(
			'```toml title="protostar.toml"\n[shim-env-vars]\nA = "b"\n```',
		);
		expect(markdown).toContain(
			'```yaml title="protostar.yaml"\nshimEnvVars:\n  A: \'b\'\n```',
		);
		expect(markdown).toContain('```json title="protostar.json"');
	});
});

describe('labels', () => {
	it('writes types, versions, and labels as text', async () => {
		expect(
			await renderToMarkdown(<TypeLabel type="Record<string, Id[]>" />),
		).toBe('(`Record<string, Id[]>`)');
		expect(await renderToMarkdown(<VersionLabel version="0.64.0" />)).toBe(
			'(since v0.64.0)',
		);
		expect(await renderToMarkdown(<Label text="Tier 0" />)).toBe('**Tier 0**');
	});
});

describe('Callout', () => {
	it.each([
		[undefined, 'NOTE'],
		['info', 'NOTE'],
		['tip', 'TIP'],
		['success', 'TIP'],
		['warn', 'WARNING'],
		['warning', 'WARNING'],
		['error', 'CAUTION'],
	] as const)('writes the type %s as %s', async (type, alert) => {
		expect(
			await renderToMarkdown(<Callout type={type}>{'\nText\n'}</Callout>),
		).toBe(`> [!${alert}]\n> Text`);
	});

	it('prefixes every line', async () => {
		expect(
			await renderToMarkdown(
				<Callout title="Title">{'\nText\n\n- One\n- Two\n'}</Callout>,
			),
		).toBe('> [!NOTE]\n> **Title**\n>\n> Text\n>\n> - One\n> - Two');
	});
});

describe('Cards', () => {
	it('writes a list of links', async () => {
		expect(
			await renderToMarkdown(
				<Cards>
					<Card description="Run them." href="/moon/docs/task" title="Tasks" />
					<Card href="/moon/docs/project" title="Projects" />
				</Cards>,
			),
		).toBe(
			'- [Tasks](/moon/docs/task) - Run them.\n- [Projects](/moon/docs/project)',
		);
	});
});

describe('Tabs', () => {
	it('labels tabs by index or value', async () => {
		expect(
			await renderToMarkdown(
				<Tabs items={['String', 'Object']}>
					{'\n'}
					<Tab>{'\nFirst\n'}</Tab>
					{'\n'}
					<Tab value="Object">{'\nSecond\n'}</Tab>
					{'\n'}
				</Tabs>,
			),
		).toBe('**String**\n\nFirst\n\n**Object**\n\nSecond');
	});
});
