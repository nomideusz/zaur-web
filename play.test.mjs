import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inside, keepsOld, leastLeft, sorted, tidy, verify } from './src/lib/play/rules.ts';

const languages = ['en', 'pl', 'de', 'fr', 'uk'];
const words = Object.fromEntries(languages.map((l) => [l, JSON.parse(readFileSync(new URL(`./src/lib/messages/${l}.json`, import.meta.url)))]));
const each = (l, prefix, part = '') => {
	const out = [];
	for (let i = 0; words[l][`${prefix}.${i}${part}`] !== undefined; i++) out.push(words[l][`${prefix}.${i}${part}`]);
	return out;
};

test('every language has the same messages', () => {
	const keys = Object.keys(words.en).sort();
	for (const l of languages) assert.deepEqual(Object.keys(words[l]).sort(), keys, l);
});

test('a reading under 40% of a stored timetable is not believed', () => {
	assert.equal(keepsOld(12, 5), false);
	assert.equal(keepsOld(12, 4), true);
	assert.equal(keepsOld(5, 0), false);
});

test('the mail floor has one best place', () => {
	const mails = [0.97, 0.53].map((sure) => ({ sure, right: true })).concat([0.47, 0.2].map((sure) => ({ sure, right: false })));
	assert.equal(leastLeft(mails), 2);
	assert.deepEqual(sorted(mails, 0.5), { wrong: 0, left: 2 });
	assert.deepEqual(sorted(mails, 0.3), { wrong: 1, left: 1 });
	assert.deepEqual(sorted(mails, 0.6), { wrong: 0, left: 3 });
});

test('a ticket site’s line comes down to its title', () => {
	for (const [line, title] of [
		['LALKA 2D DUBBING', 'Lalka'],
		['Zapomniana wyspa (2D, Dub)', 'Zapomniana wyspa'],
		['„Lalka” 2D NAP', 'Lalka'],
		['DKF: Lalka', 'Lalka'],
		['Lalka [2D] lektor', 'Lalka'],
		['Kidnap', 'Kidnap'],
		['Lalka IMAX 2D napisy', 'Lalka']
	]) assert.equal(tidy(line), title);
	// Every film of the toy, in every language and every shape the toy gives it.
	for (const l of languages) {
		for (const film of each(l, 'play.kino.films')) {
			const loud = film.toLocaleUpperCase(l);
			for (const line of [`${loud} 2D DUBBING`, `${film} - napisy`, `DKF: ${film}`, `${film} (2D, Dub)`, `„${film}” 2D NAP`, `${loud} | NAPISY PL`, `PORANEK – ${loud}`, `${film} [2D] lektor`, `KINO SENIORA: ${film}`, `${loud} 3D / NAPISY`, `${film} 2D, dubbing PL`, `${film} IMAX 2D napisy`])
				assert.equal(tidy(line).toLocaleLowerCase(l), film.toLocaleLowerCase(l), line);
		}
	}
});

test('a fact stands only on a quote from the page', () => {
	assert.equal(verify('Open 6–9 August.', '6-9 August', 'open 6 – 9 august'), true);
	assert.equal(verify('Open 6–9 August.', '7 August', '6–9 August'), false);
	assert.equal(verify('Open 6–9 August.', '6–9 August', 'from 6–9 August'), false);
	// The toy promises two made-up facts, and marks a true one's quote inside a single line.
	for (const l of languages) {
		const page = each(l, 'play.festivals.page');
		const values = each(l, 'play.festivals.facts', '.value');
		const quotes = each(l, 'play.festivals.facts', '.quote');
		const real = quotes.map((q, i) => verify(page.join(' '), values[i], q));
		assert.deepEqual(real, [true, false, true, true, false, true], l);
		quotes.forEach((q, i) => real[i] && assert.ok(page.some((line) => line.includes(q)), `${l}: ${q}`));
	}
});

test('only a place within the border can be the loneliest', () => {
	const [xs, ys] = [[0, 10, 10, 5, 0], [0, 0, 10, 4, 10]];
	assert.equal(inside(2, 3, xs, ys), true);
	assert.equal(inside(5, 8, xs, ys), false);
	assert.equal(inside(-1, 5, xs, ys), false);
	// The file's own outline: Kraków and the tip of Bieszczady are in, Kaliningrad and the sea are not.
	const file = JSON.parse(readFileSync(new URL('./src/lib/play/points.json', import.meta.url)));
	const sum = (steps, first, unit) => { let at = 0; return steps.map((s) => first + (at += s) * unit); };
	const lng = sum(file.edge.x, file.west, file.dx);
	const lat = sum(file.edge.y, file.north, -file.dy);
	for (const [name, x, y, within] of [['Kraków', 19.94, 50.06, true], ['Wołosate', 22.68, 49.07, true], ['Szczecin', 14.55, 53.43, true], ['Kaliningrad', 20.5, 54.7, false], ['the Baltic', 17, 54.95, false], ['Lviv', 24.03, 49.84, false]])
		assert.equal(inside(x, y, lng, lat), within, name);
	assert.ok(file.record > 20 && file.record < 40);
});

test('the words count the points that are on the map', () => {
	const { x } = JSON.parse(readFileSync(new URL('./src/lib/play/points.json', import.meta.url)));
	for (const l of languages) {
		const said = words[l]['work.kompi.proof.1.v'].match(/^\d[\d\s.,]*/)[0].replace(/\D/g, '');
		assert.equal(+said, x.length, l);
	}
});
