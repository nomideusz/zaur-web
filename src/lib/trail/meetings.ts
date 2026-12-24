// Who comes along between two stops. Each is one cut-out carried across the view as the
// camera goes the p-th part of the way, so scrolling back sends them back too.
import balloon from './props/balloon.webp';
import cloud from './props/cloud.webp';
import darker from './props/cloud-night.webp';
import fox from './props/fox.webp';
import knight from './props/knight.webp';
import letter from './props/letter.webp';
import owl from './props/owl.webp';
import poppies from './props/poppies.webp';
import raven from './props/raven.webp';
import sheep from './props/sheep.webp';
import stag from './props/stag.webp';
import whale from './props/whale.webp';

export type View = {
	/** How much of the way is gone. */
	p: number;
	vw: number;
	vh: number;
	/** The height of a picture on this screen: every cut-out is sized by it. */
	tall: number;
	/** The path's height at a point of the screen. */
	ground: (x: number) => number;
	/** A point of the scene left behind, or of the one ahead, on the screen. */
	behind: (u: number, v: number) => [number, number];
	ahead: (u: number, v: number) => [number, number];
};
type Spot = { x: number; y: number; turn?: number; size?: number; fade?: number };
export type Meeting = {
	art: string;
	/** The same one after dark. */
	late?: string;
	/** Its width against the picture's height, and its own height against its width. */
	wide: number;
	ratio: number;
	/** What it stands on, or hangs by. */
	by: 'feet' | 'middle';
	/** Between the visitor and Zaur. */
	front?: true;
	/** When it is about. By day, if nothing is said. */
	hour?: 'night' | 'both';
	/** Mirrored. */
	turned?: true;
	/** Where it is; nothing while it is out of sight. */
	at: (view: View, width: number) => Spot | undefined;
};

const { sin, abs, min, max, PI } = Math;
const clamp = (n: number) => min(1, max(0, n));

/** From past the right edge to past the left one; `middle` is when it is halfway. */
const pass = ({ p, vw }: View, width: number, middle: number) => vw / 2 + (middle - p) * ((vw / 2 + width / 2 + 24) / middle);

/** On foot, coming the other way: up and down, and a little from side to side. */
const trot =
	(middle: number, stride: number, far: number): Meeting['at'] =>
	(view, width) => {
		if (view.p <= 0 || view.p >= 0.96) return;
		const x = pass(view, width, middle);
		const beat = (x / (view.tall * stride)) * PI;
		return { x, y: view.ground(x) - view.tall * (far + 0.012 * abs(sin(beat))), turn: 1.5 * sin(beat) };
	};

const post = (i: number): Meeting => ({
	art: letter,
	wide: [0.2, 0.13, 0.27, 0.1, 0.17][i],
	ratio: 221 / 360,
	by: 'middle',
	front: i % 2 ? undefined : true,
	at(view) {
		const t = clamp((view.p - i * 0.06) / 0.66);
		if (t <= 0 || t >= 1) return;
		const [x, y] = view.behind(0.605, 0.71);
		return {
			x: x + view.vw * (0.42 * sin(t * PI * 0.9) - t * (0.5 + i * 0.07)) + view.tall * 0.05 * sin(t * 9 + i),
			y: y + view.vh * (-0.72 * t - 0.1 * i * t * (1 - t)) + view.tall * 0.05 * sin(t * 11 + i * 2),
			turn: -50 * t + 26 * sin(t * 8 + i * 1.4),
			size: 0.2 + 1.1 * t
		};
	}
});

const mist = (i: number): Meeting => ({
	art: cloud,
	late: darker,
	hour: 'both',
	wide: [2.1, 1.5, 2.6, 1.8][i],
	ratio: 506 / 900,
	by: 'middle',
	front: i === 1 ? undefined : true,
	turned: i % 2 ? true : undefined,
	at(view, width) {
		if (view.p <= 0 || view.p >= 1) return;
		const middle = [0.38, 0.45, 0.5, 0.58][i];
		return {
			x: view.vw / 2 + (middle - view.p) * (view.vw * 0.9 + width * 0.8),
			y: view.vh * [0.62, 0.8, 0.9, 0.5][i],
			fade: sin(PI * view.p) ** 0.7
		};
	}
});

/** Without a sound, and lower in the middle of its way than at either end. */
const glide = (wide: number, high: number, middle: number): Meeting => ({
	art: owl,
	wide,
	ratio: 416 / 760,
	by: 'middle',
	hour: 'night',
	at(view, width) {
		if (view.p <= 0 || view.p >= 1) return;
		const t = view.p - middle;
		return { x: pass(view, width, middle), y: view.vh * (high - 1.1 * t * t) + view.tall * 0.012 * sin(view.p * 21), turn: 16 * t, size: 1 + 0.25 * t };
	}
});

/** By the stop they come after. */
export const meetings: Meeting[][] = [
	[
		{ art: poppies, wide: 0.72, ratio: 619 / 1200, by: 'feet', front: true, turned: true, at: (view, width) => (view.p > 0 && view.p < 1 ? { x: pass(view, width, 0.5), y: view.vh * 1.04 } : undefined) },
		{ art: poppies, wide: 1.25, ratio: 619 / 1200, by: 'feet', front: true, at: (view, width) => (view.p > 0 && view.p < 1 ? { x: pass(view, width, 0.36), y: view.vh * 1.1 } : undefined) },
		glide(0.62, 0.5, 0.48)
	],
	[
		{ art: knight, wide: 0.5, ratio: 783 / 760, by: 'feet', at: trot(0.4, 0.2, 0.004) },
		{ art: fox, wide: 0.42, ratio: 373 / 760, by: 'feet', hour: 'night', at: trot(0.45, 0.1, 0.004) }
	],
	[],
	[post(0), post(1), post(2), post(3), post(4)],
	[{ art: sheep, wide: 0.62, ratio: 527 / 900, by: 'feet', at: trot(0.42, 0.11, 0.008) }, glide(0.4, 0.42, 0.4)],
	[
		{
			// It overtakes him, and is on its post before he is there.
			art: raven,
			wide: 0.5,
			ratio: 568 / 760,
			by: 'middle',
			at(view) {
				const t = clamp(view.p / 0.9);
				if (t <= 0 || t >= 1) return;
				const [x, y] = view.ahead(0.6, 0.61);
				const s = 1 - t;
				return {
					x: s * s * -view.vw * 0.25 + 2 * s * t * view.vw * 0.62 + t * t * x,
					y: s * s * view.vh * 0.34 - 2 * s * t * view.vh * 0.02 + t * t * y,
					turn: -14 + 34 * t,
					size: 1.15 - 0.8 * t
				};
			}
		}
	],
	[
		{
			art: raven,
			wide: 0.5,
			ratio: 568 / 760,
			by: 'middle',
			at(view) {
				const t = clamp((view.p - 0.03) / 0.6);
				if (t <= 0 || t >= 1) return;
				const [x, y] = view.behind(0.6, 0.61);
				return { x: x + view.vw * 0.95 * t ** 1.4, y: y - view.vh * 0.62 * t ** 0.8, turn: -16, size: 0.35 + 0.85 * t };
			}
		},
		{
			art: balloon,
			wide: 0.34,
			ratio: 758 / 520,
			by: 'middle',
			// Low enough to pass under the menu, whose words it would swallow.
			at: (view, width) =>
				view.p > 0 && view.p < 1 ? { x: pass(view, width, 0.46), y: view.vh * (0.6 - 0.22 * view.p), turn: 3 * sin(view.p * 9) } : undefined
		}
	],
	[{ art: stag, wide: 0.62, ratio: 695 / 820, by: 'feet', hour: 'night', at: trot(0.45, 0.17, 0.006) }],
	[
		{
			// Out of the clouds, once round, and down again.
			art: whale,
			wide: 1.15,
			ratio: 550 / 1200,
			by: 'middle',
			hour: 'night',
			at: (view, width) =>
				view.p > 0.04 && view.p < 0.96 ? { x: pass(view, width, 0.5), y: view.vh * (1.12 - 0.62 * sin(PI * view.p)), turn: 22 * (0.5 - view.p) * -1, fade: clamp(sin(PI * view.p) * 2.4) } : undefined
		},
		mist(1),
		mist(0),
		mist(2),
		mist(3)
	]
];

/** What Zaur makes of it: he looks up at whatever flies, and jumps at thunder and sheep. */
export function mood(link: number, p: number, night = false): 'look_up' | 'surprise' | undefined {
	if (night) {
		if (p > 0.25 && p < 0.65 && (link === 0 || link === 4 || link === 8)) return 'look_up';
		return link === 7 && p > 0.4 && p < 0.54 ? 'surprise' : undefined;
	}
	if (link === 1 && p > 0.28 && p < 0.56) return 'look_up';
	if (link === 2 && p > 0.47 && p < 0.6) return 'surprise';
	if (link === 3 && p > 0.2 && p < 0.55) return 'look_up';
	if (link === 4 && p > 0.42 && p < 0.52) return 'surprise';
	if (link === 5 && p > 0.12 && p < 0.6) return 'look_up';
	if (link === 6 && p > 0.3 && p < 0.7) return 'look_up';
}
