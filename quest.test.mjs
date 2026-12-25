import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahead, can, lamps, letter, lit, next, nextIn, open, pocket, route, scraps, steps, ways } from './src/lib/trail/play/quest.ts';

const reachable = (done, room) => route(room).every((one) => open(done, one));
const moves = (done) => steps.filter((one) => can(done, one.id) && reachable(done, one.room));

test('there is no way to get stuck: every game that can be played can be finished', () => {
	const seen = new Set();
	const queue = [[]];
	let ends = 0;
	while (queue.length) {
		const done = queue.pop();
		const name = [...done].sort().join();
		if (seen.has(name)) continue;
		seen.add(name);
		const open = moves(done);
		if (!open.length) {
			assert.equal(done.length, steps.length, `stuck after ${done.join(', ')}`);
			ends++;
		}
		for (const one of open) queue.push([...done, one.id]);
	}
	assert.equal(ends, 1);
	assert.ok(seen.size > 100, 'there is more than one way through');
});

test('whoever follows the hints gets to the end', () => {
	const done = [];
	for (let i = 0; i < steps.length; i++) {
		const one = next(done);
		assert.ok(one, `no hint after ${done.at(-1)}`);
		done.push(one.id);
	}
	assert.equal(done.at(-1), 'sit');
	assert.deepEqual(pocket(done), []);
	for (const stop of lamps) assert.ok(lit(done, stop), stop);
});

test('nothing is used that is never found, and nothing is found twice', () => {
	const gives = steps.flatMap(({ gives }) => gives ?? []);
	assert.equal(new Set(gives).size, gives.length);
	assert.deepEqual(new Set(steps.flatMap(({ needs }) => needs ?? [])), new Set(gives));
	assert.equal(steps.filter(({ lights }) => lights).length, lamps.length);
	const rooms = new Set([...lamps, 'contact', ...ways.map(({ to }) => to)]);
	for (const { id, room, after = [] } of steps) {
		assert.ok(rooms.has(room), room);
		for (const before of after) assert.ok(steps.findIndex((one) => one.id === before) < steps.findIndex((one) => one.id === id));
	}
});

test('the night and its rooms wait for the clock', () => {
	for (const room of ['within', 'glass', 'clouds', 'bench']) assert.equal(open(['key'], room), false);
	assert.equal(open(['time'], 'within'), true);
});

test('Zaur knows the front door, and who came in by it', () => {
	assert.equal(ahead('fixtar', 'attic'), 'stairs');
	assert.equal(ahead('zaur', 'attic'), 'stairs');
	assert.equal(ahead('stairs', 'attic', true), 'attic');
	// The desk is in the post room: from the hall that is the letterbox, or back between the shelves.
	assert.equal(ahead('stairs', 'desk', true), 'zaur');
	assert.equal(ahead('attic', 'desk'), 'desk');
	assert.equal(ahead('stairs', 'zaur', true), 'zaur');
	assert.equal(ahead('attic', 'attic', true), 'attic');
	assert.equal(ahead('kruk', 'works'), 'works');
	assert.equal(ahead('attic', 'tower', true), 'study');
	assert.equal(ahead('tower', 'zaur', true), 'zaur');
});

test('the letter in the house can be finished from anywhere, and the game never waits for it', () => {
	const rooms = new Set([...lamps, ...ways.map(({ to }) => to)]);
	for (const { room } of letter) assert.ok(rooms.has(room), room);
	assert.equal(new Set([...steps, ...letter].map(({ id }) => id)).size, steps.length + letter.length);
	assert.deepEqual(letter.filter(({ gives }) => gives === 'scrap').map(({ id }) => id).sort(), [...scraps].sort());
	for (const { after = [], needs } of steps) assert.ok(needs !== 'letter' && needs !== 'scrap' && !after.some((id) => letter.some((one) => one.id === id)));
	// Before the first step of the game, and after the last one.
	for (const before of [[], steps.map(({ id }) => id)]) {
		const queue = [before];
		const seen = new Set();
		let ends = 0;
		while (queue.length) {
			const done = queue.pop();
			const name = [...done].sort().join();
			if (seen.has(name)) continue;
			seen.add(name);
			const on = letter.filter((one) => can(done, one.id) && reachable(done, one.room));
			if (!on.length) {
				ends++;
				assert.equal(done.length, before.length + letter.length, `stuck after ${done.join(', ')}`);
				assert.deepEqual(pocket(done), []);
			}
			for (const one of on) queue.push([...done, one.id]);
		}
		assert.equal(ends, 1);
	}
	assert.deepEqual(pocket(['cup', 'cage']), ['scrap']);
});

test('in the house Zaur helps with the letter, unless the game leads through there', () => {
	const done = [];
	for (const { id } of letter) {
		const one = nextIn(done, id === 'post' ? 'zaur' : 'stairs');
		assert.equal(one.id, id);
		done.push(id);
	}
	assert.equal(nextIn(done, 'stairs').id, 'key');
	assert.equal(nextIn([], 'fixtar').id, 'key');
	assert.equal(nextIn(['key', 'unlock', 'crank'], 'stairs').id, 'mirror');
	assert.equal(nextIn(['key', 'unlock', 'crank'], 'kitchen').id, 'cup');
	assert.equal(nextIn(steps.map(({ id }) => id), 'kruk').id, 'cup');
});
