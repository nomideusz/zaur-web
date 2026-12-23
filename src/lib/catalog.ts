// Everything the site lists: products, packages, client work and small things of
// my own. The words live in src/lib/messages; this keeps the facts that are not
// language (ids, links, order) and the page each thing is shown on.
import { intlLocale, localizeHref } from '@nomideusz/svelte-i18n';
import type { UsedList } from './UsedIn.svelte';
import { platesFor } from './plates';
import { i18n, t, list, pairs } from './i18n';
import { routing } from './i18n-routing';

export const origin = 'https://zaur.app';
export const github = 'https://github.com/nomideusz';
export const linkedin = 'https://www.linkedin.com/in/bartosz-dymet';
/** Every svelte-* package has its demo and docs on one hub: svelte.zaur.app/<name>. */
export const hub = 'https://svelte.zaur.app';

// The work, in the order an employer should read it. Every claim is a fact from the
// product's own repo. `uses` is read from each product's code at build time
// (usage.ts); the lists here are only the fallback for a build that cannot read the repo.
export type Work = {
	id: string;
	name: string;
	kind: string;
	href: string;
	/** The domain its section title shows, when it is not href's host. */
	site?: string;
	what: string;
	uses: string[];
	source?: string;
	built?: string[];
	proof?: [string, string][];
	parts?: [string, string][];
	/** A second address worth opening, beside the product's own. */
	also?: string;
	/** Live windows shown instead of a capture, when the product itself sits behind a sign-in. */
	demos?: { id: string; href: string; name: string; label?: string; note: string }[];
	/** Back-office screens with their names and captions: a product that has them leads the poster. */
	panels?: { src: string; name: string; note: string }[];
	/** The page its small live window shows, when its home is not the product. */
	view?: string;
	/** Not launched yet: shown folded under Work in progress, not among the products. */
	wip?: boolean;
};
type WorkFacts = Pick<Work, 'id' | 'name' | 'href' | 'site' | 'source' | 'uses' | 'wip' | 'also' | 'view'> & { demos?: { id: string; href: string; label?: string }[] };
const facts: WorkFacts[] = [
	{
		id: 'szkolyjogi',
		name: 'Szkoły Jogi',
		href: 'https://szkolyjogi.pl',
		uses: ['zaur-world', 'svelte-calendar', 'svelte-search', 'svelte-i18n', 'svelte-geometrize', 'svelte-qr', 'svelte-media', 'svelte-scheduler', 'svelte-payments', 'svelte-notify']
	},
	// Client work, but a whole product: the one site of a client's shown with its admin.
	{ id: 'fixtar', name: 'FixTar', href: 'https://fixtar.pl', uses: ['svelte-search'] },
	{
		id: 'zaur',
		name: 'Zaur',
		href: 'https://mail.zaur.app',
		site: 'zaur.app',
		source: 'https://github.com/nomideusz/zaur',
		also: 'https://register.zaur.app',
		demos: [{ id: 'mail-demo', href: 'https://demo.zaur.app', label: 'mail.zaur.app' }],
		uses: ['svelte-calendar']
	},
	{
		id: 'thebest',
		name: 'thebest.travel',
		href: 'https://thebest.travel',
		wip: true,
		uses: ['svelte-calendar', 'svelte-scheduler', 'svelte-search', 'svelte-i18n', 'svelte-qr', 'svelte-media', 'svelte-notify', 'svelte-payments']
	},
	// A redesign proposal for a service that is not mine, on invented data: the copy says both.
	{ id: 'tanialociara', name: 'Tania Lociara', href: 'https://tanialociara.zaur.app', wip: true, uses: [] },
	// The product itself is private, behind a sign-in: this is its open demo, with a made-up person.
	{ id: 'jobs', name: 'Jobs', href: 'https://jobs-demo.zaur.app', uses: [] },
	{ id: 'kino', name: 'Kino', href: 'https://kino.net.pl', view: 'https://kino.net.pl/tarnow', uses: ['svelte-i18n', 'svelte-notify'] },
	{ id: 'kompi', name: 'Kompi', href: 'https://kompi.pl', uses: [] },
	{ id: 'festivals', name: 'Friendly Festivals', href: 'https://festivals.zaur.app', uses: ['zaur-world', 'svelte-search', 'svelte-i18n', 'svelte-media', 'svelte-notify'] },
	{ id: 'kruk', name: 'Kruk', href: 'https://kruk.zaur.app', uses: [] }
];
const packages = [
	{
		name: '@nomideusz/zaur-world',
		npm: 'https://www.npmjs.com/package/@nomideusz/zaur-world',
		// Its demo is Radio Bartek, played under its sky right in the row.
		demo: 'https://radiobartek.com',
		source: 'https://github.com/nomideusz/zaur-world'
	},
	{
		name: '@nomideusz/svelte-calendar',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-calendar',
		demo: 'https://svelte-calendar.xyz',
		source: 'https://github.com/nomideusz/svelte-calendar'
	},
	{
		name: '@nomideusz/svelte-search',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-search',
		source: 'https://github.com/nomideusz/svelte-search'
	},
	{
		name: '@nomideusz/svelte-i18n',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-i18n',
		source: 'https://github.com/nomideusz/svelte-i18n'
	},
	{
		name: '@nomideusz/svelte-geometrize',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-geometrize',
		source: 'https://github.com/nomideusz/svelte-geometrize'
	},
	{
		name: '@nomideusz/svelte-qr',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-qr',
		source: 'https://github.com/nomideusz/svelte-qr'
	},
	{
		name: '@nomideusz/svelte-media',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-media',
		source: 'https://github.com/nomideusz/svelte-media'
	},
	{
		name: '@nomideusz/svelte-scheduler',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-scheduler'
	},
	{
		name: '@nomideusz/svelte-payments',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-payments'
	},
	{
		name: '@nomideusz/svelte-notify',
		npm: 'https://www.npmjs.com/package/@nomideusz/svelte-notify'
	}
] as { name: string; npm: string; demo?: string; source?: string }[];
const skillFacts = [{ name: 'simple-web-design', source: 'https://github.com/nomideusz/simple-web-design' }];

export type Site = {
	id: string;
	name: string;
	desc: string;
	href: string;
	basket: 'client' | 'side';
	specs: [string, string][];
	uses?: string[];
	/** Played live as zaur-world's demo in the packages, not as a card. */
	live?: boolean;
};
const siteFacts: Pick<Site, 'id' | 'name' | 'href' | 'basket' | 'uses' | 'live'>[] = [
	{ id: 'pikastro', name: 'pikastro.eu', href: 'https://pikastro.eu', basket: 'client' },
	{ id: 'wibroakustyka', name: 'wibroakustyka.ai', href: 'https://wibroakustyka.ai', basket: 'client' },
	{ id: 'tutitutu', name: 'tutitutu.pl', href: 'https://tutitutu.pl', basket: 'client' },
	{ id: 'arteterapia', name: 'arteterapia.zaur.app', href: 'https://arteterapia.zaur.app', basket: 'client' },
	{ id: 'intertech', name: 'intertechpoland.pl', href: 'https://intertechpoland.pl', basket: 'client' },
	{ id: 'polaczenie', name: 'gabinet-polaczenie.pl', href: 'https://gabinet-polaczenie.pl', basket: 'client' },
	{ id: 'kurcz', name: 'kurcz.pl', href: 'https://kurcz.pl', basket: 'client', uses: ['svelte-i18n'] },
	{ id: 'radiobartek', name: 'radiobartek.com', href: 'https://radiobartek.com', basket: 'side', live: true, uses: ['zaur-world'] },
	// Only its owner can sign in, so it opens at its code; the capture is of invented sites.
	{ id: 'stats', name: 'Stats', href: 'https://github.com/nomideusz/zaur-stats', basket: 'side' }
];
// Panels are captures of local copies filled with invented people, schools and
// orders: never a production screen.
const panelShots = import.meta.glob('./panels/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
export const panel = (name: string) => panelShots[`./panels/${name}.webp`];
// Windows: a capture of the live site (src/lib/windows, provenance embedded),
// replaced by the site itself where its headers allow framing (checked at prerender).
const shots = import.meta.glob('./windows/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
export const shot = (id: string): string | undefined => shots[`./windows/${id}.webp`];
export const host = (href: string) => new URL(href).host;

/** A page of this site in the language being read. */
export const to = (path: string) => localizeHref(path, i18n.locale, routing);

/** A smaller project as a ruled row: a picture, then the facts. */
export type Card = { id: string; name: string; href: string; img?: string; full?: string; desc: string; specs: [string, string][]; uses?: string[] };

/**
 * The lists with their words in, for the language set when it is called: once per
 * page, as the page starts. `uses` is what the build read from each product's code.
 */
export function catalog(detected: Record<string, string[]> = {}) {
	const work: Work[] = facts.map((f) => {
		const built = list(`work.${f.id}.built`);
		const parts = pairs(`work.${f.id}.parts`);
		const panels = pairs(`work.${f.id}.panels`).map(([name, note], i) => ({ src: panel(`${f.id}-${i + 1}`), name, note }));
		return {
			...f,
			uses: detected[f.id] ?? f.uses,
			kind: t(`work.${f.id}.kind`),
			what: t(`work.${f.id}.what`),
			built: built.length ? built : undefined,
			proof: pairs(`work.${f.id}.proof`),
			parts: parts.length ? parts : undefined,
			panels: panels.length ? panels : undefined,
			demos: f.demos?.map((d) => ({ ...d, name: t(`demo.${d.id}.name`), note: t(`demo.${d.id}.note`) }))
		};
	});
	const websites: Site[] = siteFacts.map((s) => ({ ...s, uses: detected[s.id] ?? s.uses, desc: t(`site.${s.id}.desc`), specs: pairs(`site.${s.id}.specs`) }));
	const pkgs = packages.map((p) => {
		const id = p.name.split('/')[1];
		const home = id.startsWith('svelte-') ? `${hub}/${id.slice(7)}` : undefined;
		// svelte-calendar keeps its own domain (it forwards to the hub) and its Google numbers.
		return { ...p, id, demo: p.demo ?? home, docs: home && `${home}/docs`, desc: t(`pkg.${id}`) };
	});
	const cards = (basket: Site['basket']): Card[] =>
		websites.filter((w) => w.basket === basket && !w.live).map((w) => ({ ...w, img: platesFor(w.id, w.name)?.frames[0].src, full: panel(`${w.id}-1`) }));

	const and = new Intl.ListFormat(intlLocale(i18n.locale), { type: 'conjunction' });
	/** "Used in A and B", each name linked to where the site shows it; the radio plays in the sky, so it links out. */
	const usedLine = (id: string): UsedList | null => {
		const rows = [
			...work.filter((w) => w.uses?.includes(id)).map((w) => ({ name: w.name, href: `${to(w.wip ? '/clients' : '/')}#${w.id}` })),
			...websites.filter((w) => w.uses?.includes(id)).map((w) => ({ name: w.name, href: w.live ? w.href : `${to('/clients')}#${w.id}` }))
		];
		if (!rows.length) return null;
		const [before, after] = t('packages.usedIn', { list: '\u0001' }).split('\u0001');
		const hrefs = new Map(rows.map((r) => [r.name, r.href]));
		return { before, after, parts: and.formatToParts(rows.map((r) => r.name)).map((p) => ({ text: p.value, href: p.type === 'element' ? hrefs.get(p.value) : undefined })) };
	};

	return {
		work,
		products: work.filter((w) => !w.wip),
		wip: work.filter((w) => w.wip),
		websites,
		clients: cards('client'),
		side: cards('side'),
		pkgs,
		skills: skillFacts.map((s) => ({ ...s, desc: t(`skill.${s.name}`) })),
		usedLine,
		npmOf: (id: string) => pkgs.find((p) => p.id === id)?.npm,
		/** A package's Docs and Source, where it has them; the links in its head. */
		linksOf: (id: string) => {
			const p = pkgs.find((x) => x.id === id);
			return { docs: p?.docs, source: p?.source };
		}
	};
}
export type Catalog = ReturnType<typeof catalog>;
