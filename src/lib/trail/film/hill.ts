// The raven's hill, drawn whole in one canvas: the sky and its clouds, the hill with its real
// depth, grass in the wind, rooks round the castle, windows at nightfall, and the raven.
// The trail says where the camera is; everything else here lives by itself.
import { AdditiveBlending, BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Camera, PlaneGeometry, Points, Scene, Vector2, Vector4, Color, NoColorSpace } from 'three';
import art from '../kruk.webp';
import flies from '../props/raven.webp';
import sits from '../props/perched.webp';
import { breath, fold, noise, paint, picture, projector, rehearse, relief } from './gl';
import map from './kruk-relief.webp';
import skies from './kruk-sky.webp';
import { createRaven } from './raven';

/** Where the camera stands: what Trail works out for its pictures, in points of the screen. */
export type Shot = {
	/** The picture at rest, and how far it has moved. */
	left: number;
	top: number;
	width: number;
	height: number;
	x: number;
	y: number;
	/** How much of a scene the camera has passed: before 0 it is on its way here. */
	pass: number;
	/** The soft edge to the scene beside it: where it begins, and on which side this one lies. */
	edge: number;
	feather: number;
	side: -1 | 0 | 1;
	/** How far the night next door has come over. */
	dusk: number;
	/** The plain sky behind the menu, and whether the picture lies under open sky. */
	cap: number;
	upright: boolean;
};
/** The raven: in the air at some place, away altogether, or (nothing said) on its post. */
export type Spot = { x: number; y: number; turn: number; size: number } | 'gone' | undefined;

const sky = new Color().setStyle('#d4c18a', NoColorSpace);
const quad = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4(position.xy * 2., 0, 1); }`;

/** Where a point of the screen lies in the picture, and what of this scene is seen there. */
const lens = /* glsl */ `
uniform vec2 view, sway;
uniform vec4 pic, seam;
uniform float dpr, dusk, time, cap, upright;
vec2 spot(vec2 at) { return (at - pic.xy) / pic.zw; }
float edge(float x) {
	float f = (x - seam.x) / seam.y;
	float a = f < .2 ? f * .5 : f < .5 ? .1 + (f - .2) / .3 * .4 : f < .8 ? .5 + (f - .5) / .3 * .4 : .9 + (f - .8) * .5;
	a = clamp(a, 0., 1.);
	return seam.z > 0. ? a : seam.z < 0. ? 1. - a : 1.;
}`;

const country = /* glsl */ `
uniform sampler2D art, map, skies;
uniform vec3 sky;
out vec4 ink;
${lens}
${noise}
${fold}
vec4 sheet(vec2 u) { u = fold(u); return texture(map, vec2(u.x, u.y * .66691)); }
float depthAt(vec2 u) { u = fold(u); return texture(map, vec2(clamp(u.x * .5, .001, .499), .66761 + u.y * .33169)).r; }
float bends(vec2 u) { u = fold(u); return texture(map, vec2(clamp(.5 + u.x * .5, .501, .999), .66761 + u.y * .33169)).r; }
${relief}
void main() {
	vec2 at = vec2(gl_FragCoord.x, view.y * dpr - gl_FragCoord.y) / dpr;
	float seen = edge(at.x);
	if (seen <= 0.) { ink = vec4(0); return; }
	vec2 u = spot(at);

	// Clouds: far off, slow, and never quite the same shape.
	vec2 v = u + sway * .12;
	vec2 puff = vec2(haze(v * vec2(5., 7.) + vec2(time * .021, 3.)), haze(v * vec2(6., 5.) - vec2(time * .017, 9.))) - .5;
	v += puff * .0125 + vec2(.011 * sin(time * .035), 0.);
	vec3 c = texture(skies, v).rgb;

	vec3 hit = meet(u, sway, .16);
	vec2 s = hit.xy;
	float d = hit.z;
	float w = bends(s);
	float gust = .25 + .95 * smoothstep(.3, .8, haze(vec2(s.x * 3.2 - time * .42, s.y * 2. + time * .05)));
	s.x += w * gust * (.0017 * sin(s.x * 74. + s.y * 31. - time * 2.3) + .0011 * sin(s.x * 171. - s.y * 97. - time * 3.9)) * (.55 + d);
	s.y += w * gust * .0008 * sin(s.x * 93. - time * 2.9);
	vec3 hill = texture(art, s).rgb;
	// The shadows of clouds cross the slope, and the sun comes back after them.
	float cover = smoothstep(.42, .72, haze(vec2(s.x * 2.7 - time * .034, s.y * 3.4 + s.x)) * .72 + haze(vec2(s.x * 6. - time * .06, s.y * 7.)) * .28);
	hill *= mix(vec3(1.045, 1.035, 1.), vec3(.76, .79, .84), cover * (.9 - .5 * d));
	// A gust shows as a paler sheen running over the grass.
	hill += hill * w * d * .2 * (gust - .6);
	c = mix(c, hill, sheet(s).r);

	c *= mix(vec3(1), vec3(.69, .388, .31), dusk);
	c = mix(c, sky, clamp(1. - at.y / cap, 0., 1.));
	if (upright > 0.) c = mix(c, sky, clamp(1. - u.y / .2, 0., 1.));
	ink = vec4(c, 1) * seen;
}`;

/** Windows in the village, in points of its picture, with their depth. */
const lit: [x: number, y: number, size: number][] = [
	[1099, 581, 9], [1119, 578, 9], [1111, 617, 11], [1146, 578, 7], [1187, 577, 6],
	[1247, 534, 9], [1277, 531, 9], [1321, 531, 9], [1264, 571, 10], [1349, 530, 7],
	[1399, 466, 8], [1425, 463, 8], [1471, 461, 8], [1420, 497, 8], [1530, 493, 8], [1587, 509, 9],
	[1217, 476, 7], [1240, 473, 7], [1295, 466, 6], [1218, 514, 8], [1130, 514, 6], [1398, 409, 6], [1495, 253, 5], [1467, 321, 6], [1006, 621, 7]
];

const { min, max, sin } = Math;

export async function createHill(canvas: HTMLCanvasElement) {
	const files = await Promise.all([picture(art), picture(map), picture(skies), picture(sits, true), picture(flies, true)]);
	await breath();
	const stage = projector(canvas, true);
	const view = new Vector2(1, 1);
	const u = {
		view: { value: view },
		sway: { value: new Vector2() },
		pic: { value: new Vector4(0, 0, 1, 1) },
		seam: { value: new Vector4(0, 1, 0, 0) },
		dpr: { value: 1 },
		dusk: { value: 0 },
		time: { value: 0 },
		cap: { value: 100 },
		upright: { value: 0 },
		art: { value: files[0] },
		map: { value: files[1] },
		skies: { value: files[2] },
		sky: { value: sky }
	};
	const camera = new Camera();
	const scene = new Scene();
	const land = new Mesh(new PlaneGeometry(1, 1), paint(u, quad, country));

	const panes = new BufferGeometry();
	panes.setAttribute('position', new BufferAttribute(new Float32Array(lit.flatMap(([x, y, size]) => [x / 1672, y / 941, size])), 3));
	const glow = paint(
		u,
		/* glsl */ `
		in vec3 position;
		out float on;
		${lens}
		void main() {
			vec2 at = pic.xy + (position.xy + sway * .17) * pic.zw;
			float own = fract(sin(position.x * 917.) * 437.5);
			// One after another, as people come home.
			on = smoothstep(.16 + own * .5, .24 + own * .5, dusk) * edge(at.x) * (.86 + .14 * sin(time * (1. + own * 3.) + own * 40.));
			gl_Position = vec4(at.x / view.x * 2. - 1., 1. - at.y / view.y * 2., 0, 1);
			gl_PointSize = max(6., position.z * pic.w / 941. * dpr * 4.4);
		}`,
		/* glsl */ `
		in float on;
		out vec4 ink;
		void main() {
			if (on <= 0.) discard;
			vec2 p = (gl_PointCoord - .5) * 2.;
			float pane = smoothstep(.24, .15, max(abs(p.x) * 1.25, abs(p.y) * .86));
			float halo = pow(max(0., 1. - length(p)), 2.6);
			ink = vec4(vec3(1., .74, .34) * (pane * .85 + halo * .5) * on, 0.);
		}`
	);
	glow.blending = AdditiveBlending;
	glow.premultipliedAlpha = true;

	// Rooks. Each has a ring of its own round the tower, and passes behind it.
	const rook = new InstancedBufferGeometry();
	rook.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 0, -0.16, 0, 0, 0.2, 0, 1, 0, 0, 0, 0.2, 0, 0, -0.16, 0]), 3));
	const count = 13;
	rook.instanceCount = count;
	rook.setAttribute('own', new InstancedBufferAttribute(new Float32Array(Array.from({ length: count * 4 }, (_, i) => (Math.sin(i * 91.7 + 4) * 9371.3) % 1).map((n) => (n < 0 ? n + 1 : n))), 4));
	const flock = {
		...u,
		fright: { value: 0 }
	};
	const rooks = new Mesh(
		rook,
		paint(
			flock,
			/* glsl */ `
			uniform float fright;
			in vec3 position;
			in vec4 own;
			out float back, dark;
			${lens}
			void main() {
				float a = time * (.2 + .16 * own.x) * (own.y > .3 ? 1. : -1.) + own.z * 6.283;
				float ring = (.026 + .05 * own.x) * (1. + fright * (1.3 + own.w));
				vec3 o = vec3(cos(a) * ring, -.055 * own.w - .012 * sin(a * 2. + own.z * 9.) - fright * .1 * own.x, sin(a));
				vec2 c = vec2(.893, .262) + sway * .13 + vec2(o.x, o.y * 1.777 + o.z * ring * .5);
				float size = .0056 * (1. + .28 * o.z) * (.8 + .4 * own.w);
				// A few strokes, then a glide.
				float stroke = sin(time * (9. + 4. * own.y) + own.z * 30.) * max(fright, smoothstep(-.35, .4, sin(time * .7 + own.w * 20.)));
				float heading = -sin(a);
				vec2 p = vec2(position.x * (.45 + .55 * abs(heading)), position.y - abs(position.x) * (.18 + .62 * stroke));
				vec2 at = pic.xy + (c + p * size * vec2(1, 1.777)) * pic.zw;
				back = -o.z;
				dark = edge(at.x);
				gl_Position = vec4(at.x / view.x * 2. - 1., 1. - at.y / view.y * 2., 0, 1);
			}`,
			/* glsl */ `
			uniform sampler2D map;
			in float back, dark;
			out vec4 ink;
			${lens}
			void main() {
				vec2 at = vec2(gl_FragCoord.x, view.y * dpr - gl_FragCoord.y) / dpr;
				vec2 s = spot(at) - sway * .13;
				float hidden = step(0., back) * texture(map, vec2(s.x, s.y * .66691)).r;
				float a = .82 * dark * (1. - hidden);
				ink = vec4(vec3(.17, .16, .12) * mix(1., .6, dusk) * a, a);
			}`
		)
	);
	await breath();
	const raven = await createRaven(files[3], files[4], view);
	const lamps = new Points(panes, glow);
	for (const one of [land, lamps, rooks, raven.sitter, raven.flier]) {
		one.frustumCulled = false;
		scene.add(one);
	}
	scene.children.forEach((one, i) => (one.renderOrder = i));

	let shot: Shot | undefined;
	let spot: Spot;
	let eyes = { x: 0, y: 0 };
	let lean = { x: 0, y: 0 };
	let leaning = { x: 0, y: 0 };
	let time = 20;
	let last = 0;
	let fright = 0;
	let up = false;
	let sharp = 1;
	let slow = 0;

	view.set(64, 36);
	u.pic.value.set(0, 0, 64, 36);
	raven.pose(time, 0, { x: 30, y: 20, size: 10 }, eyes, undefined, 0);
	await rehearse(stage, scene, camera, files);

	function size() {
		const fine = min(devicePixelRatio || 1, 1.5) * sharp;
		stage.setPixelRatio(fine);
		stage.setSize(view.x, view.y, false);
		u.dpr.value = stage.domElement.width / view.x;
	}

	return {
		size(width: number, height: number) {
			view.set(width, height);
			size();
		},
		/** Where the camera is, and where the raven is if it is in the air. */
		aim(next: Shot, flies: Spot) {
			shot = next;
			spot = flies;
		},
		/** What the raven has its eye on, and how far the visitor leans to a side (-1 to 1). */
		look(at: { x: number; y: number }, side: { x: number; y: number }) {
			eyes = at;
			lean = side;
		},
		call: () => raven.call(time),
		/** `moving` is false while the wind is still: the same picture, standing. */
		draw(now: number, moving: boolean) {
			if (!shot) return;
			const gap = last ? (now - last) / 1000 : 0;
			last = now;
			const dt = moving ? min(0.05, max(0, gap)) : 0;
			time += dt;
			// A screen that cannot keep up gets a softer picture rather than a slower one.
			if (moving && gap > 0.024 && gap < 0.2) slow++;
			else if (slow > 0) slow -= 0.25;
			if (slow > 40 && sharp > 0.6) {
				sharp *= 0.8;
				slow = 0;
				size();
			}
			const ease = moving ? 1 - Math.exp(-3.2 * dt) : 1;
			leaning.x += ((moving ? lean.x : 0) - leaning.x) * ease;
			leaning.y += ((moving ? lean.y : 0) - leaning.y) * ease;
			const { left, top, width, height, x, y } = shot;
			u.time.value = time;
			u.pic.value.set(left + x, top + y, width, height);
			u.seam.value.set(shot.edge, shot.feather, shot.side, 0);
			u.dusk.value = shot.dusk;
			u.cap.value = shot.cap;
			u.upright.value = shot.upright ? 1 : 0;
			// Near things pass faster than far ones, by the path and by a lean of the head.
			u.sway.value.set(-shot.pass * 0.12 - leaning.x * 0.017 + 0.0016 * sin(time * 0.31), -leaning.y * 0.009);

			const sway = u.sway.value;
			// The post is this near, so the raven moves as it does.
			const post = { x: left + x + (0.6015 + sway.x * 0.45) * width, y: top + y + (0.6905 + sway.y * 0.45) * height, size: 0.094 * width };
			raven.pose(time, dt, post, eyes, spot, shot.dusk);
			// When it goes, everybody round the castle goes up.
			if (!up && spot && shot.side < 0) fright = 1;
			up = !!spot;
			fright *= Math.exp(-0.5 * dt);
			flock.fright.value = fright;
			stage.render(scene, camera);
		},
		dispose() {
			files.forEach((file) => {
				file.dispose();
				(file.image as ImageBitmap).close();
			});
			stage.dispose();
		}
	};
}
export type Hill = Awaited<ReturnType<typeof createHill>>;
