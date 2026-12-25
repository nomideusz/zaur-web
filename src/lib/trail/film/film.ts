// The whole walk in one canvas: ten painted scenes, at most two of them in view, and what
// lives in each. The trail says where the camera is; everything else here goes by itself.
import { Camera, CanvasTexture, Color, DataTexture, LinearFilter, Mesh, NoColorSpace, PlaneGeometry, RedFormat, Scene, Texture, Vector2, Vector4, type Object3D } from 'three';
import { poses, walk } from '../frames';
import flag from '../props/flag.webp';
import lantern from '../props/lantern.webp';
import letter from '../props/letter.webp';
import type { Scene as Place } from '../scenes';
import { breath, fold, lens, paint, picture, projector, quad, rehearse, type Uniforms } from './gl';
import { createHill } from './hill';
import { country, type Kind } from './plates';

/** Where the camera stands: what Trail works out for its pictures, in points of the screen. */
export type Shot = {
	/** Every picture at rest. */
	left: number;
	top: number;
	width: number;
	height: number;
	/** The scenes in view, west and east, how far each has moved, and how much of the way is gone. */
	west: number;
	east: number;
	x: [number, number];
	y: [number, number];
	p: number;
	/** The soft edge between them. */
	edge: number;
	feather: number;
	/** How far the night next door has come over a day. */
	dusk: number;
	/** The stop he is at. */
	at: number;
};
/** The raven: in the air at some place, away altogether, or (nothing said) on its post. */
export type Spot = { x: number; y: number; turn: number; size: number } | 'gone' | undefined;

const maps = import.meta.glob('./*-relief.webp', { eager: true, import: 'default' }) as Record<string, string>;
const { min, max, sin, exp, floor } = Math;
const near = (from: number, to: number, pace: number, dt: number) => to + (from - to) * exp(-pace * dt);
const smooth = (n: number) => n * n * (3 - 2 * n);

/** What one scene is drawn with. `view`, `dpr` and `time` are the same for all of them. */
export type Plate = {
	u: Uniforms;
	objects: Object3D[];
	load: () => Promise<Texture[]>;
	each?: (time: number, dt: number) => void;
};

/** A cut-out that hangs or flies in a scene: `spot` is its middle and its width, in the picture. */
const hung = (u: Uniforms, art: Texture, ratio: number, depth: number) => {
	const own = { ...u, art: { value: art }, where: { value: new Vector4() }, seen: { value: 0 } };
	const mesh = new Mesh(
		new PlaneGeometry(1, 1),
		paint(
			own,
			/* glsl */ `
			uniform vec4 where;
			in vec3 position;
			out vec2 uv;
			out float side;
			${lens}
			void main() {
				uv = position.xy + .5;
				vec2 p = position.xy * vec2(1., ${ratio.toFixed(4)}) * where.z * pic.z;
				float c = cos(where.w), s = sin(where.w);
				vec2 at = pic.xy + (where.xy + sway * ${depth.toFixed(3)}) * pic.zw + mat2(c, s, -s, c) * p;
				side = edge(at.x);
				gl_Position = place(at);
			}`,
			/* glsl */ `
			uniform sampler2D art;
			uniform float seen;
			in vec2 uv;
			in float side;
			out vec4 ink;
			void main() { ink = texture(art, uv) * seen * side; }`
		)
	);
	mesh.visible = false;
	return Object.assign(mesh, { set: (x: number, y: number, width: number, turn: number, seen: number) => {
		own.where.value.set(x, y, width, turn);
		own.seen.value = seen;
		mesh.visible = seen > 0;
	} });
};

/** The red flag: a net of cloth whose folds run out from the mast. */
const cloth = (u: Uniforms, art: Texture, [left, top, width]: [number, number, number], turned: boolean) => {
	const own = { ...u, art: { value: art }, up: { value: turned ? 0 : 1 } };
	const shape = new PlaneGeometry(1, 1, 60, 8);
	const mesh = new Mesh(
		shape,
		paint(
			own,
			/* glsl */ `
			uniform sampler2D map;
			uniform float up;
			in vec3 position;
			out vec2 uv;
			out float slope, side;
			${lens}
			${fold}
			void main() {
				uv = vec2(position.x + .5, .5 - position.y);
				float far = uv.x;
				float swell = far * 6.6 - time * 4.6;
				float y = 46. + 30. * pow(far, .8) * sin(swell) + 7. * far * sin(far * 13. - time * 7.3) + 16. * far * far;
				vec2 p = vec2(far * (.97 - .03 * sin(swell) * far), (uv.y * 250. + y + (1. - up) * 308.) / 420.);
				${turned ? 'p.x = 1. - p.x;' : ''}
				vec2 foot = vec2(${left.toFixed(4)} + ${turned ? width.toFixed(4) : '0.'}, ${top.toFixed(4)} + .06);
				float d = texture(map, vec2(foot.x * .5, foot.y)).r;
				vec2 s = vec2(${left.toFixed(4)}, ${top.toFixed(4)}) + p * ${width.toFixed(4)} * vec2(1., 1672. / 941.);
				vec2 at = pic.xy + (s + sway * (max(d, .3) - .16)) * pic.zw;
				slope = cos(swell) * min(1., far * 2.4);
				side = edge(at.x);
				gl_Position = place(at);
			}`,
			/* glsl */ `
			uniform sampler2D art;
			uniform float up, ready;
			in vec2 uv;
			in float slope, side;
			out vec4 ink;
			void main() {
				vec4 c = texture(art, uv);
				c.rgb = mix(c.rgb, (slope > 0. ? vec3(.157, .016, .039) : vec3(1., .84, .667)) * c.a, slope > 0. ? .34 * slope : -.2 * slope);
				ink = c * side * ready * smoothstep(0., .25, up);
			}`
		)
	);
	return Object.assign(mesh, { raise: (up: number) => (own.up.value = up) });
};

/** Small things the screens show: the valley, Zaur's steps, and the numbers before a film. */
async function smallThings(first: Texture) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 1024;
	const pen = canvas.getContext('2d')!;
	const from = first.image as ImageBitmap;
	// The part of it that has always been on: two and a half screens wide, near the foot of it.
	const w = from.width / 2.5;
	const h = w / 1.135;
	pen.drawImage(from, (from.width - w) * 0.64, (from.height - h) * 0.92, w, h, 0, 0, 512, 512);
	for (const [i, pose] of [walk[1]!, walk[2]!, poses.idle, poses.look_up].entries()) {
		pen.save();
		pen.translate(i * 128, 512);
		pen.scale(6.4, 6.4);
		for (const [fill, d] of pose) {
			pen.fillStyle = fill;
			pen.fill(new Path2D(d));
		}
		pen.restore();
	}
	const face = getComputedStyle(document.documentElement).getPropertyValue('--display') || 'serif';
	const font = `italic 900 150px ${face}`;
	await document.fonts.load(font, '321').catch(() => {});
	pen.font = font;
	pen.fillStyle = '#000';
	pen.textAlign = 'center';
	pen.textBaseline = 'middle';
	for (const [i, n] of ['3', '2', '1'].entries()) pen.fillText(n, 512 + (i + 0.5) * (512 / 3), 90);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = NoColorSpace;
	texture.flipY = false;
	return texture;
}

async function little(url: string) {
	const image = new Image();
	image.src = url;
	await image.decode();
	const texture = new Texture(image);
	texture.colorSpace = NoColorSpace;
	texture.flipY = false;
	texture.generateMipmaps = false;
	texture.minFilter = LinearFilter;
	texture.needsUpdate = true;
	return texture;
}

export async function createFilm(canvas: HTMLCanvasElement, places: Place[], from: number) {
	// The opening picture is on the page already; a phone has its small copy.
	const { art, small } = places[0]!;
	const opening = small && matchMedia('(max-width: 760px) and (orientation: portrait)').matches ? small : art;
	const [first, red, post, light, ...tinies] = await Promise.all([picture(opening), picture(flag, true), picture(letter, true), picture(lantern, true), ...places.map(({ tiny }) => little(tiny))]);
	const props = await smallThings(first);
	await breath();
	const stage = projector(canvas, false);
	const view = new Vector2(64, 36);
	const nowhere = new DataTexture(new Uint8Array([0]), 1, 1, RedFormat);
	nowhere.needsUpdate = true;
	const all = { view: { value: view }, dpr: { value: 1 }, time: { value: 20 }, cap: { value: 100 }, upright: { value: 0 }, walks: { value: 2 }, knocked: { value: 0 }, answer: { value: 0 }, props: { value: props } };
	const base = (place: Place): Uniforms => ({
		...all,
		sway: { value: new Vector2() },
		pic: { value: new Vector4(0, 0, 64, 36) },
		seam: { value: new Vector4(0, 1, 0, 0) },
		dusk: { value: 0 },
		sky: { value: new Color().setStyle(place.sky, NoColorSpace) },
		ready: { value: 0 },
		since: { value: 0 },
		here: { value: 0 },
		calm: { value: 0 },
		art: { value: nowhere },
		map: { value: nowhere }
	});
	const raven = places.findIndex(({ has }) => has === 'raven');
	const hill = await createHill(base(places[raven]!));
	let lanterns: ReturnType<typeof hung>[] = [];

	const plates: Plate[] = places.map((place, i) => {
		if (i === raven) {
			hill.plate.u.tiny = { value: tinies[i] };
			return hill.plate;
		}
		const u = base(place);
		u.tiny = { value: tinies[i] };
		const kind: Kind = place.has ?? 'stage';
		const land = new Mesh(new PlaneGeometry(1, 1), paint(u, quad, country(kind)));
		const plate: Plate = {
			u,
			objects: [land],
			async load() {
				const name = place.art.split('/').at(-1)!.split('.')[0];
				const [art, relief] = await Promise.all([i ? picture(place.art) : first, picture(maps[`./${name}-relief.webp`]!)]);
				u.art!.value = art;
				u.map!.value = relief;
				return [art, relief];
			}
		};
		if (kind === 'flag') plate.objects.push(cloth(u, red, [0.706, 0.214, 0.155], false));
		if (kind === 'mast') {
			const flies = cloth(u, red, [0.716, 0.136, 0.154], true);
			lanterns = Array.from({ length: 12 }, () => hung(u, light, 1.3, 0.2));
			plate.objects.push(flies, ...lanterns);
			plate.each = () => flies.raise(smooth(min(1, max(0, (u.since!.value - 0.5) / 2.6))) * u.here!.value);
		}
		if (kind === 'letterbox') {
			const mail = hung(u, post, 221 / 360, 0.45);
			plate.objects.push(mail);
			plate.each = () => {
				const t = u.since!.value > 1.2 ? ((u.since!.value - 1.2) % 8) / 8 : 0;
				const e = smooth(t);
				const size = 0.044 * (0.3 + 0.6 * min(1, e * 1.2));
				mail.set(0.606 - 0.185 * e ** 1.6 + 0.012 * sin(t * 22) * t, 0.716 - 0.43 * e ** 1.3, size, -0.6 * sin(t * 3.1) + 0.5 * t * t, u.here!.value * min(1, t / 0.08) * min(1, (1 - t) / 0.2));
			};
		}
		return plate;
	});

	const scene = new Scene();
	const camera = new Camera();
	for (const { objects } of plates) for (const one of objects) {
		one.frustumCulled = false;
		scene.add(one);
	}
	hill.pose(20, 0, undefined, 0, false);
	for (const file of [first, props, ...tinies]) stage.initTexture(file);
	// The scenes round him are made ready now, and the rest while he walks on.
	const [close, later] = [plates.filter((_, i) => Math.abs(i - from) < 2), plates.filter((_, i) => Math.abs(i - from) >= 2)];
	await rehearse(stage, scene, camera, close.flatMap(({ objects }) => objects));
	const onward = later.sort((a, b) => Math.abs(plates.indexOf(a) - from) - Math.abs(plates.indexOf(b) - from));
	for (const one of scene.children) one.visible = false;
	const rest = rehearse(stage, scene, camera, onward.flatMap(({ objects }) => objects));
	// Whoever shows the film asks how this went. It may go wrong before anybody has asked.
	rest.catch(() => {});

	let shot: Shot | undefined;
	let spot: Spot;
	let lean = { x: 0, y: 0 };
	const leaning = { x: 0, y: 0 };
	let last = 0;
	let sharp = 1;
	let slow = 0;
	let gone = false;
	let knocked = false;
	let lit = 0;
	/** The letter has been posted, and the house answers. Undefined until somebody has said so. */
	let answered: boolean | undefined;
	const asked = new Set<Plate>();
	const loaded: Texture[] = [];
	let queue = Promise.resolve();
	/** The same stops after dark: made when night falls for the first time. */
	let nights: Plate[] | undefined;
	let falling: Promise<void> | undefined;
	let night = false;
	/** It has been dark, or light, since before anybody looked. */
	let abrupt = true;
	/** How much of the night is there. */
	let after = 0;
	let lights: number[] = [];

	async function darken(scenes: { id: string; scene: Place }[]) {
		const { createDark } = await import('./night');
		const tiny = await Promise.all(scenes.map(({ scene }) => little(scene.tiny)));
		const made: Plate[] = [];
		for (const [i, { id, scene: place }] of scenes.entries()) {
			await breath();
			made.push(createDark(id, place, plates[i]!.u, places[i]!.art, nowhere, tiny[i]!));
		}
		if (gone) return;
		loaded.push(...tiny);
		for (const file of tiny) stage.initTexture(file);
		const objects = made.flatMap(({ objects }) => objects);
		for (const one of objects) {
			one.frustumCulled = one.visible = false;
			scene.add(one);
		}
		await rehearse(stage, scene, camera, objects, true);
		nights = made;
	}
	/** Fetch a scene, and hand it to the graphics card in a quiet moment. */
	function fetchFor(plate: Plate | undefined) {
		if (!plate || asked.has(plate)) return;
		asked.add(plate);
		const files = plate.load();
		files.catch(() => {});
		queue = queue.then(async () => {
			try {
				for (const file of await files) {
					await breath();
					if (gone) return;
					stage.initTexture(file);
					// The card has it now. A second copy in memory helps nobody.
					(file.image as ImageBitmap).close();
					loaded.push(file);
				}
				// From here on it comes up out of its small copy.
				plate.u.ready!.value = 0.001;
			} catch {
				// It stays small and soft, and is asked for again next time.
				asked.delete(plate);
			}
		});
	}

	function size() {
		stage.setPixelRatio(min(devicePixelRatio || 1, 1.5) * sharp);
		stage.setSize(view.x, view.y, false);
		all.dpr.value = stage.domElement.width / view.x;
	}

	return {
		/** Settled when every scene is ready; fails if one cannot be drawn. */
		rest,
		size(width: number, height: number, cap: number, upright: boolean, calm: boolean) {
			view.set(width, height);
			all.cap.value = cap;
			all.upright.value = upright ? 1 : 0;
			plates.at(-1)!.u.calm!.value = calm ? 1 : 0;
			size();
		},
		/** Fetch a scene as it is at this hour. */
		want: (i: number) => fetchFor((night ? nights : plates)?.[i]),
		/** Everything asked for so far is here, and need not come up out of its small copy. */
		async set() {
			await queue;
			for (const { u } of [...plates, ...(nights ?? [])]) if (u.ready!.value) u.ready!.value = 1;
		},
		/** What time it is, and how much light each stop has at night, 0 to 1. `scenes` are the stops after dark. */
		async night(on: boolean, lit: number[], scenes: { id: string; scene: Place }[]) {
			lights = lit;
			night = on;
			if (on && !nights) await (falling ??= darken(scenes));
		},
		aim(next: Shot, flies: Spot) {
			shot = next;
			spot = flies;
		},
		/** What the raven has its eye on, and how far the visitor leans to a side (-1 to 1). */
		look(at: { x: number; y: number }, side: { x: number; y: number }) {
			hill.eyes(at);
			lean = side;
		},
		knock: (on: boolean) => (knocked = on),
		lanterns: (n: number) => (lit = n),
		answer(on: boolean) {
			// What was posted on another day has been answered long ago.
			if (answered === undefined || !on) all.answer.value = +on;
			answered = on;
		},
		call: () => hill.call(all.time.value),
		/** `moving` is false while the wind is still: the same picture, standing. `paced`: every frame is drawn. */
		draw(now: number, moving: boolean, paced = true) {
			if (!shot) return;
			const gap = last ? (now - last) / 1000 : 0;
			last = now;
			const dt = moving ? min(0.05, max(0, gap)) : 0;
			const time = (all.time.value += dt);
			// A screen that cannot keep up gets a softer picture rather than a slower one.
			if (paced && moving && gap > 0.024 && gap < 0.2) slow++;
			else if (slow > 0) slow -= 0.25;
			if (slow > 40 && sharp > 0.6) {
				sharp *= 0.8;
				slow = 0;
				size();
			}
			const go = (n: number, to: number, pace: number) => (moving ? near(n, to, pace, dt) : to);
			leaning.x = go(leaning.x, moving ? lean.x : 0, 3.2);
			leaning.y = go(leaning.y, moving ? lean.y : 0, 3.2);
			all.walks.value = moving ? floor(time / 0.23) % 2 : 2;
			all.knocked.value = go(all.knocked.value, knocked ? 1 : 0, 18);
			if (answered && all.answer.value < 1) all.answer.value = moving ? min(1, all.answer.value + dt / 6) : 1;
			const { west, east, p, left, top, width, height } = shot;
			// Night falls, or morning comes, once there is a picture of it to show.
			const shown = night ? nights : plates;
			if (after !== +night && shown?.[west]?.u.ready!.value && shown[east]?.u.ready!.value) after = moving && !abrupt ? min(1, max(0, after + (night ? dt : -dt) / 3.2)) : +night;
			if (after === +night) abrupt = false;
			nights?.forEach(({ u }, i) => {
				u.after!.value = smooth(after);
				u.lit!.value = go(u.lit!.value, after > 0.7 ? (lights[i] ?? 0) : 0, 1.1);
			});
			plates.forEach(({ u, objects, each }, i) => {
				const ahead = i === east && east !== west;
				const on = i === west || ahead;
				if (!on) {
					for (const one of [...objects, ...(nights?.[i]?.objects ?? [])]) one.visible = false;
					u.here!.value = u.since!.value = 0;
					return;
				}
				const n = ahead ? 1 : 0;
				u.pic!.value.set(left + shot!.x[n]!, top + shot!.y[n]!, width, height);
				u.seam!.value.set(shot!.edge, shot!.feather, ahead ? 1 : east !== west ? -1 : 0, 0);
				u.dusk!.value = places[i]!.night ? 0 : shot!.dusk;
				// Near things pass faster than far ones, by the path and by a lean of the head.
				const pass = ahead ? p - 1 : p;
				u.sway!.value.set(-pass * (i === raven ? 0.12 : 0.065) - leaning.x * (i === raven ? 0.017 : 0.012) + 0.0016 * sin(time * 0.31), -leaning.y * 0.009);
				for (const own of [u, nights?.[i]?.u]) if (own?.ready!.value) own.ready!.value = moving ? min(1, own.ready!.value + dt * 3) : 1;
				const here = shot!.at === i;
				u.here!.value = go(u.here!.value, here ? 1 : 0, 9);
				if (here) u.since!.value = moving ? u.since!.value + dt : max(u.since!.value, 4.4);
				else if (u.here!.value < 0.02) u.since!.value = 0;
				objects.forEach((one, k) => {
					one.visible = after < 1;
					one.renderOrder = (ahead ? 100 : 0) + k;
				});
				if (after > 0) nights?.[i]?.objects.forEach((one, k) => {
					one.visible = true;
					one.renderOrder = (ahead ? 100 : 0) + 50 + k;
				});
				if (after === 1) return;
				each?.(time, dt);
				if (i === places.length - 1) lanterns.forEach((one, k) => {
					if (k >= lit) return void (one.visible = false);
					const t = 0.5 - 0.5 * Math.cos(((time + k * 1.8) / 6) * Math.PI);
					const wide = (1.3 + (k % 4) * 0.37) / 100;
					one.set((57 + ((k * 11) % 31)) / 100 + wide * (0.35 + 0.6 * t), (18 + ((k * 17) % 26)) / 100 + wide * 1.77 * (1 - 1.05 * t), wide, -0.12 + 0.21 * t, u.ready!.value);
				});
			});
			const n = raven === east && east !== west ? 1 : 0;
			if (after < 1 && (raven === west || raven === east)) hill.pose(time, dt, spot, shot.dusk, n === 0 && east !== west);
			stage.render(scene, camera);
		},
		dispose() {
			gone = true;
			for (const file of [...loaded, first, red, post, light, props, nowhere, ...tinies]) file.dispose();
			stage.dispose();
		}
	};
}
export type Film = Awaited<ReturnType<typeof createFilm>>;
