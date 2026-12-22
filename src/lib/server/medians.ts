// Kruk's own numbers for its toy: the median price of a square metre of a flat for
// sale, town by town, read from its public stats page at build time. A build that
// can't read them uses the last reading kept here.
export type Town = { name: string; ppm: number; n: number };
export type Medians = { read: string; towns: Town[] };

const page = 'https://kruk.zaur.app/stats';
/** Fewer listings than this and a median says little. */
const ENOUGH = 250;

const kept: Medians = {
	read: '2026-12-22',
	towns: [
		{ name: 'Zakopane', ppm: 22879, n: 294 },
		{ name: 'Kraków', ppm: 15500, n: 26899 },
		{ name: 'Wrocław', ppm: 13331, n: 5380 },
		{ name: 'Wieliczka', ppm: 11408, n: 771 },
		{ name: 'Rzeszów', ppm: 10483, n: 3493 },
		{ name: 'Opole', ppm: 10410, n: 589 },
		{ name: 'Katowice', ppm: 9415, n: 2127 },
		{ name: 'Bielsko-Biała', ppm: 9027, n: 770 },
		{ name: 'Tychy', ppm: 8674, n: 411 },
		{ name: 'Tarnów', ppm: 8573, n: 775 },
		{ name: 'Gliwice', ppm: 8152, n: 978 },
		{ name: 'Nowy Sącz', ppm: 8152, n: 534 },
		{ name: 'Jelenia Góra', ppm: 7815, n: 340 },
		{ name: 'Legnica', ppm: 7147, n: 425 },
		{ name: 'Częstochowa', ppm: 6791, n: 1165 },
		{ name: 'Sosnowiec', ppm: 6491, n: 1011 },
		{ name: 'Zabrze', ppm: 5861, n: 608 },
		{ name: 'Wałbrzych', ppm: 5538, n: 356 },
		{ name: 'Bytom', ppm: 5101, n: 842 },
		{ name: 'Jastrzębie-Zdrój', ppm: 4815, n: 350 }
	]
};

const text = (html: string) =>
	html
		.replace(/<[^>]+>/g, '')
		.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(+code))
		.replace(/&nbsp;/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
const number = (cell: string) => Number(text(cell).replace(/\D/g, ''));

/** The city table of Kruk's stats page: name, median per m², median price, listings. */
export function parseMedians(html: string): Town[] {
	const from = html.indexOf('aria-label="Prices by city"');
	if (from < 0) return [];
	const table = html.slice(from, html.indexOf('</table>', from));
	return [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)]
		.map(([row]) => [...row.matchAll(/<td[\s\S]*?<\/td>/g)].map(([cell]) => cell))
		.filter((cells) => cells.length >= 4)
		.map((cells) => ({ name: text(cells[0]), ppm: number(cells[1]), n: number(cells[3]) }))
		.filter((town) => town.name && town.ppm > 0 && town.n >= ENOUGH);
}

export async function loadMedians(fetch: typeof globalThis.fetch): Promise<Medians> {
	try {
		const r = await fetch(page, { signal: AbortSignal.timeout(15_000) });
		if (!r.ok) throw new Error(String(r.status));
		const towns = parseMedians(await r.text());
		if (towns.length < 8) throw new Error(`only ${towns.length} towns read`);
		return { read: new Date().toISOString().slice(0, 10), towns };
	} catch (e) {
		console.warn(`[kruk] medians not read (${(e as Error).message}); the page keeps those of ${kept.read}`);
		return kept;
	}
}
