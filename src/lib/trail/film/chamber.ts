// Any of the deeper rooms: a painted picture with its depth, room to lean in, wheels that
// turn, lamps that can be lit, and as much of the dark as the hour asks for. One canvas
// serves them all, and goes from door to door.
import { Camera, CanvasTexture, LinearFilter, Mesh, NoColorSpace, PlaneGeometry, Scene, type Texture, Vector2, Vector3, Vector4 } from 'three';
import { negative } from '../rooms';
import perched from '../props/perched.webp';
import raven from '../props/raven.webp';
import { breath, noise, paint, picture, projector, rehearse, relief } from './gl';

const maps = import.meta.glob('./*-depth.webp', { eager: true, import: 'default' }) as Record<string, string>;
const mostLamps = 8;
const mostWheels = 6;
const mostCovers = 2;

/** A light: its middle and its reach in percent of the picture, its colour, and how much of it there is. */
export type Lamp = { at: [x: number, y: number, rx: number, ry: number]; ink?: [number, number, number]; on: number; flicker?: boolean };
/** A round thing seen from the front: its middle and radius in percent of the width, and its turn in degrees. */
export type Wheel = {
	at: [x: number, y: number, r: number];
	turn: number;
	/** How many spokes it has, if it turns behind what the room has in front. */
	spokes?: number;
};
export type Look = {
	/** 0 as painted, 1 the middle of the night. */
	dark: number;
	lamps: Lamp[];
	wheels: Wheel[];
	/** What stands before the wheels: boards from corner to corner, and round things. */
	front?: { boards: [x: number, y: number, x2: number, y2: number][]; rounds: [x: number, y: number, r: number][] };
	/** Clouds or mist that drift: from this height to that one, in percent, only so near, and how much. */
	drift?: [from: number, to: number, near: number, much: number];
	/** Something painted that has been taken, or put there: covered with what lies so far from it, in percent. */
	gone?: { at: [x: number, y: number, rx: number, ry: number]; from: [x: number, y: number]; on: number }[];
	/** The raven: where its feet are, how wide it is, and what it has its eye on, in percent. */
	bird?: { at: [x: number, y: number]; size: number; eye?: [x: number, y: number]; calls?: number };
};
export const honey: [number, number, number] = [1, 0.74, 0.4];

/** What the shader and the page's own things on top must agree on. */
export const lean = { x: 0.03, y: 0.021, still: 0.62 };

/** Rooms with wheels that turn. They take the graphics card four times as long to get ready, so the others do without. */
const mills = new Set(['works', 'backstage']);
const hidden = /* glsl */ `
uniform sampler2D front;
// Something stands before the wheels here.
bool hidden(vec2 p) { return textureLod(front, p, 0.).r > .5; }
`;
const turning = /* glsl */ `
	for (int i = 0; i < ${mostWheels}; i++) {
		vec4 w = wheels[i];
		if (w.z <= 0. || w.w == 0.) continue;
		vec2 q = (s - w.xy) * vec2(1.7769, 1.);
		float r = length(q);
		if (r > w.z) continue;
		bool behind = spokes[i] > 0.;
		if (behind && hidden(s)) continue;
		vec2 from = s;
		// What was behind a board when it was painted is the same one spoke further on.
		for (float k = 0.; k < max(1., spokes[i]); k++) {
			float t = w.w + k * 6.28319 / max(1., spokes[i]);
			float a = cos(t), b = sin(t);
			from = w.xy + mat2(a, -b, b, a) * q / vec2(1.7769, 1.);
			if (!behind || !hidden(from)) break;
		}
		vec3 turned = textureLod(art, fold(from), 0.).rgb;
		c = mix(c, turned, smoothstep(w.z, w.z * .975, r));
	}
`;
const inside = (wheels: boolean) => /* glsl */ `
uniform sampler2D art, map;
uniform vec2 size, push;
uniform float time, dark;
uniform vec4 lampAt[${mostLamps}], lampInk[${mostLamps}], wheels[${mostWheels}], drift, cover[${mostCovers}];
uniform vec3 cloth[${mostCovers}];
uniform float spokes[${mostWheels}];
${wheels ? hidden : ''}
out vec4 ink;
${noise}
vec2 fold(vec2 u) { return .004 + .992 * (1. - abs(mod(u, 2.) - 1.)); }
float depthAt(vec2 u) { return textureLod(map, fold(u), 0.).r; }
${relief}
void main() {
	vec2 at = vec2(gl_FragCoord.x / size.x, 1. - gl_FragCoord.y / size.y);
	vec3 hit = meet(at, push, ${lean.still});
	vec2 s = hit.xy;
	if (drift.w > 0.) {
		float open = smoothstep(drift.x - .03, drift.x + .03, s.y) * smoothstep(drift.y + .03, drift.y - .03, s.y) * smoothstep(drift.z, drift.z * .6, hit.z);
		s += open * drift.w * (vec2(haze(s * vec2(5., 11.) + vec2(time * .07, 0.)), haze(s * vec2(6., 13.) - vec2(time * .05, 7.))) - .5) * vec2(.03, .014);
	}
	vec3 c = textureLod(art, fold(s), 0.).rgb;
	for (int i = 0; i < ${mostCovers}; i++) if (cloth[i].z > 0.) c = mix(c, textureLod(art, fold(s + cloth[i].xy), 0.).rgb, cloth[i].z * smoothstep(1., .7, length((s - cover[i].xy) / cover[i].zw)));
	${wheels ? turning : ''}
	vec3 lit = vec3(0);
	float reached = 0.;
	for (int i = 0; i < ${mostLamps}; i++) {
		if (lampInk[i].a <= 0.) continue;
		float f = max(0., 1. - length((s - lampAt[i].xy) / lampAt[i].zw));
		f = f * f * (3. - 2. * f) * lampInk[i].a;
		lit += lampInk[i].rgb * f;
		reached = max(reached, f);
	}
	// The dark takes the colour first, and the light last.
	float grey = dot(c, vec3(.3, .59, .11));
	vec3 night = mix(c, vec3(grey), .45) * vec3(.24, .36, .5);
	c = mix(c, night, dark * (1. - reached * .92));
	c = c * (1. + lit * .85) + lit * lit * .1;
	ink = vec4(c, 1.);
}`;

export type Chamber = Awaited<ReturnType<typeof createChamber>>;

async function createChamber() {
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	const stage = projector(canvas, false);
	const vectors = (n: number) => Array.from({ length: n }, () => new Vector4());
	const u = {
		art: { value: null as Texture | null },
		map: { value: null as Texture | null },
		size: { value: new Vector2(64, 36) },
		push: { value: new Vector2() },
		time: { value: 0 },
		dark: { value: 0 },
		lampAt: { value: vectors(mostLamps) },
		lampInk: { value: vectors(mostLamps) },
		wheels: { value: vectors(mostWheels) },
		spokes: { value: Array<number>(mostWheels).fill(0) },
		front: { value: null as Texture | null },
		drift: { value: new Vector4() },
		cover: { value: vectors(mostCovers) },
		cloth: { value: Array.from({ length: mostCovers }, () => new Vector3()) }
	};
	const scene = new Scene();
	const camera = new Camera();
	const wall = (wheels: boolean) => {
		const one = new Mesh(new PlaneGeometry(1, 1), paint(u, 'in vec3 position; void main() { gl_Position = vec4(position.xy * 2., 0, 1); }', inside(wheels), true));
		one.frustumCulled = one.visible = false;
		scene.add(one);
		return one;
	};
	const still = wall(false);
	const mill = wall(true);

	// The bird is measured in points of a picture this large.
	const paper = new Vector2(1672, 941);
	let bird: Awaited<ReturnType<typeof import('./raven').createRaven>> | undefined;
	let hatching: Promise<void> | undefined;
	const hatch = () =>
		(hatching ??= (async () => {
			const [{ createRaven }, sits, flies] = await Promise.all([import('./raven'), picture(perched, true), picture(raven, true)]);
			const made = await createRaven(sits, flies, paper);
			for (const file of [sits, flies]) {
				await breath();
				stage.initTexture(file);
			}
			made.sitter.renderOrder = made.flier.renderOrder = 1;
			made.sitter.visible = made.flier.visible = false;
			scene.add(made.sitter, made.flier);
			await rehearse(stage, scene, camera, [made.sitter]);
			made.sitter.visible = made.flier.visible = false;
			bird = made;
		})());

	type Set = { art: Texture; map: Texture; near: (x: number, y: number) => number };
	const sets = new Map<string, Promise<Set>>();
	const ready = new Map<Mesh, Promise<void>>();
	/** A room's picture and depth, on the graphics card before anybody goes in. The last few are kept. */
	function load(id: string) {
		let set = sets.get(id);
		if (!set) {
			set = (async () => {
				const [art, map] = await Promise.all([picture(negative(id)), picture(maps[`./${id}-depth.webp`]!)]);
				// The page asks how near a thing stands, so what lies on top of it moves with it.
				const small = document.createElement('canvas');
				small.width = 104;
				small.height = 59;
				const pen = small.getContext('2d', { willReadFrequently: true })!;
				pen.drawImage(map.image as ImageBitmap, 0, 0, 104, 59);
				const { data } = pen.getImageData(0, 0, 104, 59);
				for (const file of [art, map]) {
					await breath();
					stage.initTexture(file);
					(file.image as ImageBitmap).close();
				}
				const wall = mills.has(id) ? mill : still;
				if (!ready.has(wall)) {
					u.art.value ??= art;
					u.map.value ??= map;
					ready.set(wall, rehearse(stage, scene, camera, [wall]));
				}
				await ready.get(wall);
				if (id === 'roof') await hatch();
				return { art, map, near: (x: number, y: number) => data[(Math.min(58, Math.max(0, Math.round(y * 58))) * 104 + Math.min(103, Math.max(0, Math.round(x * 103)))) * 4]! / 255 };
			})();
			set.catch(() => sets.delete(id));
		}
		sets.delete(id);
		sets.set(id, set);
		if (sets.size > 5) {
			const [old, gone] = sets.entries().next().value!;
			sets.delete(old);
			void gone.then(({ art, map }) => {
				// Its file is closed by now, so nothing may be drawn with it again.
				if (u.art.value === art) u.art.value = u.map.value = null;
				art.dispose();
				map.dispose();
			}).catch(() => {});
		}
		return set;
	}

	// What stands before the wheels never moves: it is cut out once, white on black.
	const paperwork = document.createElement('canvas');
	paperwork.width = 1672;
	paperwork.height = 941;
	const scissors = paperwork.getContext('2d', { willReadFrequently: true })!;
	const front = (u.front.value = new CanvasTexture(paperwork));
	front.colorSpace = NoColorSpace;
	front.flipY = front.generateMipmaps = false;
	front.minFilter = LinearFilter;
	let shape: Look['front'];
	function cut({ boards, rounds }: NonNullable<Look['front']>) {
		scissors.fillStyle = '#000';
		scissors.fillRect(0, 0, 1672, 941);
		scissors.fillStyle = '#fff';
		for (const [x, y, x2, y2] of boards) scissors.fillRect(x * 16.72, y * 9.41, (x2 - x) * 16.72, (y2 - y) * 9.41);
		for (const [x, y, r] of rounds) {
			scissors.beginPath();
			scissors.arc(x * 16.72, y * 9.41, r * 16.72, 0, 7);
			scissors.fill();
		}
		front.needsUpdate = true;
	}

	let last = 0;
	let dark = -1;
	const on: number[] = [];
	const turns: number[] = [];
	const at = { x: 0, y: 0 };
	let calls = 0;
	let wish = { x: 0, y: 0 };
	return {
		canvas,
		load,
		/** Hang this room's picture up. */
		enter({ art, map }: Set) {
			u.art.value = art;
			u.map.value = map;
			dark = -1;
			for (const one of u.cloth.value) one.z = 0;
			calls = 0;
			last = on.length = turns.length = 0;
			at.x = at.y = 0;
			wish = { x: 0, y: 0 };
		},
		size() {
			const box = canvas.parentElement;
			if (!box) return;
			const w = box.offsetWidth;
			const fine = Math.min(devicePixelRatio || 1, 1.5, 1920 / w);
			stage.setSize(Math.round(w * fine), Math.round(box.offsetHeight * fine), false);
			u.size.value.set(canvas.width, canvas.height);
		},
		/** Where the visitor leans, -1 to 1 each way. */
		lean: (x: number, y: number) => (wish = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }),
		/** One frame. Gives back how far the visitor is leaning by now. */
		draw(now: number, moving: boolean, look: Look) {
			const dt = moving && last ? Math.min(0.05, (now - last) / 1000) : 0;
			last = now;
			const go = (from: number, to: number, pace: number) => (moving ? to + (from - to) * Math.exp(-pace * dt) : to);
			const time = (u.time.value += dt);
			dark = u.dark.value = dark < 0 ? look.dark : go(dark, look.dark, 2.2);
			for (let i = 0; i < mostLamps; i++) {
				const lamp = look.lamps[i];
				on[i] = lamp ? (on[i] === undefined ? lamp.on : go(on[i]!, lamp.on, 5)) : 0;
				if (!lamp) {
					u.lampInk.value[i]!.w = 0;
					continue;
				}
				const [x, y, rx, ry] = lamp.at;
				u.lampAt.value[i]!.set(x / 100, y / 100, rx / 100, ry / 100);
				const unrest = lamp.flicker && moving ? 0.9 + 0.06 * Math.sin(time * 9 + i) + 0.04 * Math.sin(time * 23 + i * 2) : 1;
				u.lampInk.value[i]!.set(...(lamp.ink ?? honey), on[i]! * unrest);
			}
			for (let i = 0; i < mostWheels; i++) {
				const wheel = look.wheels[i];
				if (!wheel) {
					u.wheels.value[i]!.set(0, 0, 0, 0);
					continue;
				}
				u.spokes.value[i] = wheel.spokes ?? 0;
				turns[i] = turns[i] === undefined ? wheel.turn : go(turns[i]!, wheel.turn, 14);
				u.wheels.value[i]!.set(wheel.at[0] / 100, wheel.at[1] / 100, (wheel.at[2] / 100) * 1.7769, (turns[i]! * Math.PI) / 180);
			}
			if (look.front && look.front !== shape) cut((shape = look.front));
			if (look.drift) u.drift.value.set(look.drift[0] / 100, look.drift[1] / 100, look.drift[2], look.drift[3]);
			else u.drift.value.w = 0;
			u.cloth.value.forEach((cloth, i) => {
				const gone = look.gone?.[i];
				if (!gone) return void (cloth.z = 0);
				u.cover.value[i]!.set(gone.at[0] / 100, gone.at[1] / 100, gone.at[2] / 100, gone.at[3] / 100);
				cloth.set(gone.from[0] / 100, gone.from[1] / 100, go(cloth.z, gone.on, 6));
			});
			at.x = go(at.x, moving ? wish.x : 0, 4.5);
			at.y = go(at.y, moving ? wish.y : 0, 4.5);
			u.push.value.set(-at.x * lean.x, -at.y * lean.y);
			if (bird) {
				const it = look.bird;
				if (!it) bird.sitter.visible = false;
				else {
					const x = (it.at[0] / 100 - at.x * lean.x * 0.2) * 1672;
					const y = (it.at[1] / 100 - at.y * lean.y * 0.2) * 941;
					const eye = it.eye ? { x: it.eye[0] * 16.72, y: it.eye[1] * 9.41 } : { x: (0.5 + wish.x / 2) * 1672, y: (0.5 + wish.y / 2) * 941 };
					if ((it.calls ?? 0) !== calls) {
						calls = it.calls ?? 0;
						if (calls) bird.call(time + 20);
					}
					bird.pose(time + 20, dt, { x, y, size: it.size * 16.72 }, eye, undefined, dark * 0.9);
				}
			}
			mill.visible = look.wheels.length > 0;
			still.visible = !mill.visible;
			stage.render(scene, camera);
			return at;
		}
	};
}

let made: Promise<Chamber> | undefined;
export function chamber() {
	made ??= createChamber().catch((error) => {
		// A file may come next time; a graphics card will not.
		if (!/WebGL/.test(String(error))) made = undefined;
		throw error;
	});
	return made;
}
