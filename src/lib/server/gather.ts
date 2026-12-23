// What the pages are built from, read once per build: npm versions, which sites may be
// framed, the templates.
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dev } from '$app/env';
import { published } from '#lib/published';
import { loadTemplates } from '#lib/templates';

// The sites the page can show live: the flagships, the Zaur demos and the
// smaller products' sheets. Each is checked at prerender, and one whose headers refuse
// zaur.app a frame keeps its capture instead of a live window.
const sites = ['https://szkolyjogi.pl', 'https://thebest.travel', 'https://tanialociara.zaur.app', 'https://demo.zaur.app', 'https://jobs-demo.zaur.app', 'https://kino.net.pl/tarnow', 'https://kompi.pl', 'https://festivals.zaur.app', 'https://kruk.zaur.app'];

/** Whether these response headers let https://zaur.app put the page in a frame. */
export function framable(h: Headers) {
	const ancestors = h.get('content-security-policy')?.match(/frame-ancestors([^;]*)/)?.[1];
	if (ancestors !== undefined) return /(^|\s)(\*|https:\/\/zaur\.app)(\s|$)/.test(ancestors);
	return !h.get('x-frame-options');
}

// Only a site's own answer takes its live window away: headers that refuse the frame, or a
// page that is gone. A build that can't reach a site (a timeout, a bot check, an error page)
// has learned nothing about framing, so after a second try the window stays and the log says why.
async function canFrame(fetch: typeof globalThis.fetch, href: string) {
	let why = '';
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			const r = await fetch(href, { signal: AbortSignal.timeout(10_000) });
			if (r.ok || r.status === 404 || r.status === 410) {
				const yes = r.ok && framable(r.headers);
				if (!yes) console.warn(`[live] ${href}: ${r.ok ? 'refuses the frame' : r.status}; it keeps its capture`);
				return yes;
			}
			why = String(r.status);
		} catch (e) {
			const { name, cause } = e as Error & { cause?: { code?: string } };
			why = cause?.code ?? name;
		}
	}
	console.warn(`[live] ${href}: not checked (${why}); its live window stays`);
	return true;
}

// Every page in every language is prerendered from the same numbers: one round of npm,
// site and GitHub calls per build, not one per page (GitHub search allows ten
// unauthenticated calls a minute). Each is asked for by the pages that show it and by no
// other, so opening the homepage does not wait for three hundred templates.
type Fetch = typeof globalThis.fetch;
const once = <T>(read: (fetch: Fetch) => Promise<T>) => {
	let shared: Promise<T> | undefined;
	return (fetch: Fetch) => (shared ??= read(fetch));
};

/** Baked in at prerender, so the page ships with real numbers; it refreshes them from npm on load. */
export const versions = once(async (fetch) => {
	const pairs = await Promise.all(
		published.map((id) =>
			fetch(`https://registry.npmjs.org/@nomideusz/${id}/latest`)
				.then((r) => (r.ok ? r.json() : null))
				.then((j) => [id, j?.version] as const)
				.catch(() => [id, undefined] as const)
		)
	);
	return Object.fromEntries(pairs.filter(([, v]) => v)) as Record<string, string>;
});

/** The sites that may be framed. Only a build asks them: nine round trips are too long a wait for a dev reload. */
export const live = once(async (fetch) => {
	if (dev) return sites;
	const checked = await Promise.all(sites.map(async (href) => ((await canFrame(fetch, href)) ? href : null)));
	return checked.filter((h) => h !== null);
});

// Three hundred READMEs are ten seconds of a dev server's first visit, so dev keeps the
// list for a day (delete the file for a fresh one). A build always reads it anew.
const kept = '.svelte-kit/kept/templates.json';
export const templates = once(async (fetch) => {
	if (!dev) return loadTemplates(fetch);
	const age = await stat(kept).then((s) => Date.now() - s.mtimeMs, () => Infinity);
	if (age < 86_400_000) return JSON.parse(await readFile(kept, 'utf8')) as Awaited<ReturnType<typeof loadTemplates>>;
	const list = await loadTemplates(fetch);
	await mkdir('.svelte-kit/kept', { recursive: true });
	await writeFile(kept, JSON.stringify(list));
	return list;
});
