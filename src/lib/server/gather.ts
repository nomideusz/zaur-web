// What the pages are built from, read once per build: npm versions, which sites may be
// framed, the templates, which packages each product uses, and Kruk's city prices.
import { loadMedians } from '#lib/server/medians';
import { loadTemplates } from '#lib/templates';
import { loadUsage } from '#lib/usage';

// Package versions baked in at prerender, so the poster ships with real
// numbers; the page refreshes them from npm on load.
const names = ['zaur-world', 'svelte-calendar', 'svelte-search', 'svelte-i18n', 'svelte-geometrize', 'svelte-qr', 'svelte-media', 'svelte-scheduler', 'svelte-payments', 'svelte-notify'];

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

// Every page in every language is prerendered from the same numbers: one round of
// npm, site and GitHub calls per build, not one per page (GitHub search
// allows ten unauthenticated calls a minute).
let shared: ReturnType<typeof read> | undefined;
export const gather = (fetch: typeof globalThis.fetch) => (shared ??= read(fetch));

async function read(fetch: typeof globalThis.fetch) {
	const [pairs, live, templates, uses, medians] = await Promise.all([
		Promise.all(
			names.map((id) =>
				fetch(`https://registry.npmjs.org/@nomideusz/${id}/latest`)
					.then((r) => (r.ok ? r.json() : null))
					.then((j) => [id, j?.version] as const)
					.catch(() => [id, undefined] as const)
			)
		),
		Promise.all(sites.map(async (href) => ((await canFrame(fetch, href)) ? href : null))),
		loadTemplates(fetch),
		// Which packages each product imports, read from its repo; a product
		// missing here keeps the list written in catalog.ts.
		loadUsage(names),
		loadMedians(fetch)
	]);
	return {
		versions: Object.fromEntries(pairs.filter(([, v]) => v)) as Record<string, string>,
		live: live.filter((h) => h !== null),
		templates,
		uses,
		medians
	};
}
