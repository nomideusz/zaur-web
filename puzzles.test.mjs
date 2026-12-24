import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alight, start, touch } from './src/lib/trail/play/valves.ts';
import { figure } from './src/lib/trail/play/figure.ts';
import { join, joined } from './src/lib/trail/play/stars.ts';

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
