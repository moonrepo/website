import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPOSITORY_URL = 'https://github.com/moonrepo/website.git';

const CONTENT_DIR = 'web/content/';

function git(...args: string[]): string {
	return execFileSync('git', args, {
		encoding: 'utf8',
		env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
		maxBuffer: 64 * 1024 * 1024,
		stdio: ['ignore', 'pipe', 'pipe'],
		timeout: 60_000,
	});
}

/**
 * Dates by content file, like `moon/docs/index.mdx`, from the output of
 * `git log --format=%x00%cI --name-only`, which lists the newest commits first.
 */
export function parseLog(log: string): Record<string, string> {
	const dates: Record<string, string> = {};

	for (const commit of log.split('\0').slice(1)) {
		const [date, ...files] = commit.split('\n');

		for (const file of files) {
			if (file.startsWith(CONTENT_DIR)) {
				dates[file.slice(CONTENT_DIR.length)] ??= date;
			}
		}
	}

	return dates;
}

function readLog(repository: string): Record<string, string> {
	return parseLog(
		git(
			'-C',
			repository,
			'-c',
			'core.quotePath=false',
			'log',
			'--format=%x00%cI',
			'--name-only',
			// Detecting renames reads the contents of files, which clones don't have
			'--no-renames',
		),
	);
}

function hasHistory(repository: string): boolean {
	try {
		return (
			git('-C', repository, 'rev-parse', '--is-shallow-repository').trim() ===
			'false'
		);
	} catch {
		return false;
	}
}

/**
 * When each content file was last committed. Deployments may build without the
 * repository's history, so it's cloned from GitHub then, without file contents.
 */
export function readLastModified(): Record<string, string> {
	let clone: string | undefined;

	try {
		if (hasHistory(import.meta.dirname)) {
			return readLog(import.meta.dirname);
		}

		clone = mkdtempSync(join(tmpdir(), 'titon-website-'));
		git(
			'clone',
			'--bare',
			'--filter=blob:none',
			'--single-branch',
			REPOSITORY_URL,
			clone,
		);

		return readLog(clone);
	} catch (error) {
		// Dates are nice to have, so don't fail the build without them
		console.warn('[sitemap] Unable to read when pages were modified.', error);

		return {};
	} finally {
		if (clone) rmSync(clone, { force: true, recursive: true });
	}
}
