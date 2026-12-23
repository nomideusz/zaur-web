// The menu lies on the sky, and the sky changes under it: which of the two inks reads
// better at each end of the bar, and how much plain sky it takes to read well.
import type { Scene } from './scenes';

type Rgb = number[];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: Rgb, b: Rgb, n: number) => a.map((v, i) => v + (b[i] - v) * n);
/** What Trail's .shade multiplies a day by. */
const dusk = rgb('#b0634f');
const light = (c: Rgb) => {
	const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
};
const contrast = (a: number, b: number) => Math.max(a, b) / Math.min(a, b);
const cream = light(rgb('#fdf1da'));
const forest = light(rgb('#0b2f33'));
// AA asks for 4.5; the rest allows for a cloud or a star behind a letter.
const enough = 5.4;
const ends = { west: [0.05, 0.2, 0.36], east: [0.6, 0.78, 0.96] };

/** `share` says how much of the second scene shows at a point across the screen. */
export function behindMenu(a: Scene, b: Scene, shade: number, share: (at: number) => number) {
	const sky = ({ sky, night }: Scene) => (night ? rgb(sky) : mix(rgb(sky), rgb(sky).map((v, i) => (v * dusk[i]) / 255), shade));
	const [from, to] = [sky(a), sky(b)];
	const end = (spots: number[]) => {
		if (!!a.night === !!b.night) return { night: !!a.night, veil: 'transparent' };
		const behind = spots.map((at) => mix(from, to, share(at)));
		const worst = (ink: number, n = 0, own: Rgb = from) => Math.min(...behind.map((c) => contrast(ink, light(mix(c, own, n)))));
		const night = worst(cream) > worst(forest);
		const own = rgb((!!a.night === night ? a : b).sky);
		let n = 0;
		while (n < 1 && worst(night ? cream : forest, n, own) < enough) n += 0.05;
		return { night, veil: `rgb(${own.join(' ')} / ${Math.min(1, n).toFixed(2)})` };
	};
	return { west: end(ends.west), east: end(ends.east) };
}
