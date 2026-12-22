// The rules the toys play by, each the one its product really runs on, cut down to what
// a toy needs. Pure, so they can be tested (play.test.mjs).

/** Szkoły Jogi: a new reading this much smaller than the stored one is a broken page, not a timetable. */
export const SHRINK_MIN_OLD = 6;
export const SHRINK_KEEP = 0.4;
export const keepsOld = (stored: number, read: number) => stored >= SHRINK_MIN_OLD && read < stored * SHRINK_KEEP;

/** Zaur: under the floor an answer is not trusted, and the mail goes to Other. */
export type Guess = { sure: number; right: boolean };
export const sorted = (mails: Guess[], floor: number) => {
	const labelled = mails.filter((m) => m.sure >= floor);
	return { wrong: labelled.filter((m) => !m.right).length, left: mails.length - labelled.length };
};
/** The fewest mails that can be left over with no label wrong. */
export const leastLeft = (mails: Guess[]) => {
	const worst = Math.max(...mails.filter((m) => !m.right).map((m) => m.sure));
	return mails.filter((m) => m.sure <= worst).length;
};

/** Kino: a ticket site's line down to the film's title. */
export function tidy(line: string): string {
	let s = line.trim().replace(/^["„”“]+|["„”“]+$/gu, '');
	// A film-club or a morning cycle names itself before the film.
	s = s.replace(/^(DKF|KINO SENIORA|PORANEK)\s*[:|–-]\s*/iu, '');
	// Formats and versions trail it, in any number and order.
	const tail = /[\s\-–|,/([]+(?:2D|3D|IMAX|DUB(?:BING)?|NAP(?:ISY)?|LEKTOR|PL)[\s)\]]*$/iu;
	for (let prev = ''; prev !== s; ) {
		prev = s;
		s = s.replace(tail, '').replace(/[\s,(["„”“]+$/u, '');
	}
	// Shouting is calmed; a title in its own case is left alone.
	if (s === s.toUpperCase() && s !== s.toLowerCase()) s = s.charAt(0) + s.slice(1).toLowerCase();
	return s;
}

/** Friendly Festivals: letters and digits only, so a line break or a dash never hides a quote. */
const squash = (s: string) =>
	s
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, '');
/** A fact stands only if its quote is on the page and the value is inside the quote. */
export const verify = (page: string, value: string, quote: string) => {
	const q = squash(quote);
	const v = squash(value);
	return !!q && !!v && squash(page).includes(q) && q.includes(v);
};

/** Kompi: whether a place lies within the border, or the sea would be the loneliest of all. */
export function inside(x: number, y: number, xs: ArrayLike<number>, ys: ArrayLike<number>): boolean {
	let within = false;
	for (let i = 0, j = xs.length - 1; i < xs.length; j = i++) {
		if (ys[i] > y !== ys[j] > y && x < ((xs[j] - xs[i]) * (y - ys[i])) / (ys[j] - ys[i]) + xs[i]) within = !within;
	}
	return within;
}
