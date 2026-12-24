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
export const flag: Spot = [78.5, 31.5, 16, 18];
export const suitcase: Spot = [60.5, 71, 9, 17];

const stills = import.meta.glob('./rooms/*.webp', { eager: true, import: 'default' });
export function negative(id: string) {
	return stills[`./rooms/${id}.webp`] as string;
}

const warmed = new Set<string>();
export function warm(id: string) {
	if (warmed.has(id)) return;
	warmed.add(id);
	void import('./play/Scene.svelte').catch(() => warmed.delete(id));
	if (id === 'kruk') void import('./film/loft').then((film) => film.loft()).catch(() => {});
	const image = new Image();
	image.onerror = () => warmed.delete(id);
	image.src = negative(id);
}
