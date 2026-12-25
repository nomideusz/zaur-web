// Locations on the trail are independent of the screen crop.
// A rectangle is its centre and size as percentages of the original negative.
export type Spot = [x: number, y: number, width: number, height: number];

export const doors: Record<string, Spot> = {
	szkolyjogi: [71, 61, 38, 34],
	fixtar: [81.7, 67, 14, 33],
	zaur: [60.5, 72, 10, 21],
	jobs: [74.6, 43, 13, 54],
	kompi: [70.5, 61, 42, 27],
	kruk: [60.4, 60, 12, 21],
	kino: [76, 50, 31, 30],
	festivals: [80, 57, 28, 32]
};
/** The house by the letterbox is gone into by its own door. The whole of it can be pressed. */
export const front: Spot = [81.3, 75.6, 5, 13];
export const house: Spot = [78, 61, 23, 42];
export const flag: Spot = [78.5, 31.5, 16, 18];
export const suitcase: Spot = [60.5, 71, 9, 17];
export const bench: Spot = [78, 68, 24, 25];

/** Where a lit stop glows, for whoever has the pictures without the film: not always where its door is. */
export const lamplight: Record<string, Spot> = { ...doors, zaur: [78, 54, 15, 34], kruk: [80, 52, 26, 26] };

const stills = import.meta.glob('./rooms/*.webp', { eager: true, import: 'default' });
export function negative(id: string) {
	return stills[`./rooms/${id}.webp`] as string;
}

/** The rooms behind the rooms, all drawn by film/chamber.ts. */
export const deep = new Set(['drawer', 'desk', 'stairs', 'attic', 'works', 'roof', 'within', 'clouds', 'glass', 'behind', 'wings', 'backstage', 'bench', 'kitchen', 'study', 'radio', 'tower']);

const warmed = new Map<string, Promise<unknown>>();
/** Fetch a room before anybody is in it. Settles when its picture can be shown. */
export function warm(id: string) {
	const before = warmed.get(id);
	if (before) return before;
	void import('./play/Scene.svelte').catch(() => warmed.delete(id));
	if (deep.has(id)) void import('./film/chamber').then(async (film) => (await film.chamber()).load(id)).catch(() => {});
	if (id === 'kruk') void import('./film/loft').then((film) => film.loft()).catch(() => {});
	// By night, and by whoever asks for the evening, it is another picture.
	if (id === 'szkolyjogi') new Image().src = negative('dusk');
	const image = new Image();
	image.src = negative(id);
	const ready = image.decode().catch(() => warmed.delete(id));
	warmed.set(id, ready);
	return ready;
}
