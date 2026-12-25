// The game under the walk, as plain data: what can be done where, what it takes, and what
// comes of it. No pictures and no page in here, so quest.test.mjs can play every game there is.
export type Item = 'key' | 'crank' | 'mirror' | 'cog' | 'valve' | 'reel' | 'poppy' | 'card' | 'flame' | 'scrap' | 'letter';

export type Step = {
	id: string;
	/** The room it is done in. */
	room: string;
	/** The one thing it uses up. */
	needs?: Item;
	/** What has to be done before. */
	after?: string[];
	gives?: Item;
	/** The stop whose light it lights. */
	lights?: string;
};

/** In the order somebody would come to them who never took a detour: a hint names the first that can be done. */
export const steps: Step[] = [
	// By day: the clock over the raven's hill has stopped.
	{ id: 'key', room: 'drawer', gives: 'key' },
	{ id: 'unlock', room: 'zaur', needs: 'key' },
	{ id: 'crank', room: 'desk', after: ['unlock'], gives: 'crank' },
	{ id: 'mirror', room: 'attic', gives: 'mirror' },
	{ id: 'trade', room: 'roof', needs: 'mirror', gives: 'cog' },
	{ id: 'fit', room: 'works', needs: 'cog' },
	{ id: 'wind', room: 'works', needs: 'crank', after: ['fit'] },
	{ id: 'time', room: 'works', after: ['wind'], lights: 'kruk' },
	// By night: eight lights, and somebody can find the way back.
	{ id: 'lamp', room: 'within', after: ['time'], lights: 'fixtar' },
	{ id: 'valve', room: 'within', after: ['lamp'], gives: 'valve' },
	{ id: 'breath', room: 'szkolyjogi', after: ['time'], lights: 'szkolyjogi' },
	{ id: 'socket', room: 'behind', needs: 'valve' },
	{ id: 'glow', room: 'behind', after: ['socket'], lights: 'kompi', gives: 'reel' },
	{ id: 'film', room: 'kino', needs: 'reel', lights: 'kino' },
	{ id: 'stars', room: 'glass', after: ['time'], lights: 'jobs', gives: 'card' },
	{ id: 'poppy', room: 'behind', gives: 'poppy' },
	{ id: 'knight', room: 'backstage', needs: 'poppy' },
	{ id: 'tune', room: 'backstage', needs: 'card', after: ['knight'], lights: 'festivals', gives: 'flame' },
	{ id: 'candle', room: 'attic', needs: 'flame', lights: 'zaur' },
	{ id: 'sit', room: 'bench', after: ['lamp', 'breath', 'glow', 'film', 'stars', 'tune', 'candle'] }
];
/** What goes on in the house, for its own sake: a letter somebody wrote and tore up. The game above never waits for it. */
export const letter: Step[] = [
	{ id: 'cup', room: 'kitchen', gives: 'scrap' },
	{ id: 'steam', room: 'kitchen' },
	{ id: 'basket', room: 'study', gives: 'scrap' },
	{ id: 'dial', room: 'radio', gives: 'scrap' },
	{ id: 'cage', room: 'attic', gives: 'scrap' },
	{ id: 'join', room: 'tower', needs: 'scrap', after: ['cup', 'basket', 'dial', 'cage'], gives: 'letter' },
	{ id: 'post', room: 'zaur', needs: 'letter' }
];
/** The pieces of it, by where they were found, in the order they are read. */
export const scraps = ['cup', 'basket', 'dial', 'cage'];
const every = [...steps, ...letter];
export const step = Object.fromEntries(every.map((one) => [one.id, one])) as Record<string, Step>;

/** Which room opens into which, and what has to be done before it does. A stop's own room has its name. */
export const ways: { from: string; to: string; after?: string }[] = [
	{ from: 'fixtar', to: 'drawer' },
	{ from: 'fixtar', to: 'within', after: 'time' },
	{ from: 'zaur', to: 'desk', after: 'unlock' },
	{ from: 'zaur', to: 'stairs' },
	{ from: 'stairs', to: 'attic' },
	{ from: 'stairs', to: 'kitchen' },
	{ from: 'stairs', to: 'study' },
	{ from: 'study', to: 'radio' },
	{ from: 'radio', to: 'tower' },
	{ from: 'kruk', to: 'works' },
	{ from: 'works', to: 'roof' },
	{ from: 'szkolyjogi', to: 'clouds', after: 'breath' },
	{ from: 'jobs', to: 'glass', after: 'time' },
	{ from: 'kompi', to: 'behind' },
	{ from: 'kino', to: 'wings' },
	{ from: 'festivals', to: 'backstage' },
	{ from: 'contact', to: 'bench', after: 'candle' }
];
/** The stops that have a light, in the order they stand on the path. */
export const lamps = ['szkolyjogi', 'fixtar', 'zaur', 'jobs', 'kompi', 'kruk', 'kino', 'festivals'];

type Done = readonly string[];
const all = (done: Done, wanted: string[] = []) => wanted.every((id) => done.includes(id));

/** What is in the pocket: everything found and not yet used. */
export function pocket(done: Done): Item[] {
	const used = every.filter((one) => one.needs && done.includes(one.id)).map((one) => one.needs);
	return [...new Set(every.flatMap((one) => (one.gives && done.includes(one.id) && !used.includes(one.gives) ? [one.gives] : [])))];
}
/** It is this step's turn, whether or not the thing it takes is there. */
export const due = (done: Done, id: string) => !done.includes(id) && all(done, step[id]!.after);
export const can = (done: Done, id: string) => due(done, id) && (!step[id]!.needs || pocket(done).includes(step[id]!.needs));
export const lit = (done: Done, stop: string) => steps.some((one) => one.lights === stop && done.includes(one.id));
export const open = (done: Done, to: string) => ways.every((way) => way.to !== to || !way.after || done.includes(way.after)) && (to !== 'bench' || lamps.every((stop) => lit(done, stop)));

/** From the path to a room: the stop's own room first. */
export function route(room: string): string[] {
	const way = ways.find(({ to }) => to === room);
	return way ? [...route(way.from), room] : [room];
}
/** What is still ahead on the way to a room. The hall has a door to the path as well: who came in by it never was in the post room. */
export function ahead(from: string, to: string, front = false): string {
	const been = route(from).filter((room) => !front || room !== 'zaur');
	const way = route(to);
	// Whoever is not in the post room goes to the house by the front door.
	if (way.includes('stairs') && !been.includes('zaur')) way.shift();
	const at = way.indexOf(from);
	return at >= 0 ? (way[at + 1] ?? to) : (way.find((room) => !been.includes(room)) ?? way[0]!);
}
/** Whose door the path goes in by. */
export const stopOf = (room: string) => route(room)[0]!;
/** The first thing that can be done now, for whoever asks. */
export const next = (done: Done, all = steps) => all.find((one) => can(done, one.id) && route(one.room).every((room) => open(done, room)));
/** The same for whoever asks in this room: in the house it is the letter, unless the game leads on through here. */
export function nextIn(done: Done, room: string) {
	const [game, own] = [next(done), next(done, letter)];
	if (!game || !own) return game ?? own;
	const inside = route(room).includes('stairs') || (room === 'zaur' && own.id === 'post');
	return inside && !(route(game.room).includes(room) && room !== 'zaur') ? own : game;
}
