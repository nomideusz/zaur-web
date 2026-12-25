import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alight, start, touch } from './src/lib/trail/play/valves.ts';
import { figure } from './src/lib/trail/play/figure.ts';
import { join, joined } from './src/lib/trail/play/stars.ts';
import { fits, pieces, strewn } from './src/lib/trail/play/letter.ts';

test('the valves begin dark enough, and can be lit from wherever somebody leaves them', () => {
	assert.equal(alight(start), false);
	const seen = new Map([[start.join(), 0]]);
	const queue = [start];
	for (const row of queue) for (let i = 0; i < 7; i++) {
		const next = touch(row, i);
		if (seen.has(next.join())) continue;
		seen.set(next.join(), seen.get(row.join()) + 1);
		queue.push(next);
	}
	// Every state there is can be reached, and every touch can be taken back: so the lit one always can.
	assert.equal(seen.size, 2 ** 7);
	assert.equal(seen.get(Array(7).fill(true).join()), 3);
});

test('the stars can be joined from any of them, either way round, and in no other order', () => {
	const n = figure.length;
	for (let from = 0; from < n; from++) for (const way of [1, n - 1]) {
		let path = [];
		for (let i = 0; i < n; i++) path = join(path, (from + i * way) % n);
		assert.ok(joined(path));
	}
	assert.equal(join([0], 5), undefined);
	assert.equal(join([0, 1], 0), undefined);
});

test('the four pieces make one whole sheet, and none begins where it belongs', () => {
	const area = (p) => Math.abs(p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;
	assert.ok(Math.abs(pieces.reduce((sum, one) => sum + area(one), 0) - 10000) < 1e-6);
	assert.equal(strewn.length, pieces.length);
	for (const one of strewn) {
		assert.equal(fits(one), false);
		// With the arrow keys, six across and eight down at a time, each can be brought home.
		const near = (from, by, reach) => Array.from({ length: 41 }, (_, i) => from + (i - 20) * by).some((at) => Math.abs(at) <= reach);
		assert.ok(near(one.x, 6, 7) && near(one.y, 8, 9));
	}
	assert.ok(fits({ x: 3, y: -4, turn: 720 }));
});
