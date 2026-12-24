// The clock loft, with room to lean in. Day and night are both there; rubbing the ruby lets
// one through the other. Made once, ahead of the door, and handed to the room when it opens.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Camera, CanvasTexture, LinearFilter, Mesh, NoColorSpace, PlaneGeometry, Points, Scene, Vector2 } from 'three';
import { negative } from '../rooms';
import { breath, noise, paint, picture, projector, rehearse, relief } from './gl';
import map from './loft-relief.webp';

const lens = /* glsl */ `
uniform vec2 lean;
uniform float zoom, time, full;
uniform sampler2D rubbed;
// Rubbed clear in patches, or all at once.
float clear(vec2 u) { return max(full, smoothstep(.08, .8, texture(rubbed, u).a)); }`;

const inside = /* glsl */ `
uniform sampler2D day, night, map;
uniform vec2 size, lamp;
out vec4 ink;
${lens}
${noise}
// The outermost rows are the paper's edge, and stay out of sight.
vec2 fold(vec2 u) { return .005 + .99 * (1. - abs(mod(u, 2.) - 1.)); }
float half2 = 0.;
float depthAt(vec2 u) { u = fold(u); return texture(map, vec2(u.x, clamp(u.y * .5, .001, .499) + half2)).r; }
${relief}
/** The light of a lamp held up to the picture, by the slope of what it falls on. */
float slope(vec2 u, vec2 to) {
	vec2 e = vec2(.0036, .0064);
	vec2 g = vec2(depthAt(u + vec2(e.x, 0)) - depthAt(u - vec2(e.x, 0)), depthAt(u + vec2(0, e.y)) - depthAt(u - vec2(0, e.y)));
	g = clamp(g, -.16, .16);
	return dot(g, normalize(to + 1e-4)) * 3.2;
}
vec2 look(vec2 at, vec2 push) {
	vec2 u = .5 + (at - .5) / zoom;
	vec2 s = meet(u, push, .62).xy;
	// The clock's weight hangs free, and so does its chain.
	vec2 w = (s - vec2(.861, 0.)) / vec2(.041, .70);
	float free = smoothstep(1., .62, abs(w.x)) * smoothstep(1., .955, w.y);
	s.x += free * max(w.y, 0.) * .0036 * sin(time * 1.55);
	return s;
}
void main() {
	vec2 at = vec2(gl_FragCoord.x / size.x, 1. - gl_FragCoord.y / size.y);
	float open = clear(at);
	// Leaning moves near things most; coming closer spreads them from the middle.
	vec2 push = -lean * vec2(.03, .021) + (at - vec2(.5, .55)) * (zoom - 1.) * .9;
	vec3 a = vec3(0), b = vec3(0);
	vec2 to = lamp - at;
	float near = exp(-dot(to * vec2(1.777, 1.), to * vec2(1.777, 1.)) * 7.);
	float pulse = .5 + .5 * sin(time * 1.1);
	if (open < 1.) {
		vec2 s = look(at, push);
		// The clouds outside go by.
		float sky = smoothstep(.02, .0, depthAt(s)) * smoothstep(.3, .2, s.y);
		vec2 v = s + sky * (vec2(haze(s * 7. + time * .05), haze(s * 6. - time * .04 + 9.)) - .5) * .008;
		a = texture(day, fold(v)).rgb;
		a *= 1. + near * clamp(slope(s, to), -.35, .6);
		vec2 g = (s - vec2(.5015, .62)) * vec2(1.777, 1.);
		a.r += a.r * .16 * pulse * exp(-dot(g, g) * 16.);
	}
	if (open > 0.) {
		half2 = .5;
		vec2 s = look(at, push);
		// The raven breathes, and now and then has a closer look at what it found.
		vec2 r = (s - vec2(.365, .5)) / vec2(.055, .1);
		s -= (s - vec2(.365, .52)) * .016 * sin(time * 2.) * exp(-dot(r, r));
		vec2 h = (s - vec2(.45, .43)) / vec2(.042, .066);
		float bow = pow(max(0., sin(time * .55)), 6.);
		s -= vec2(-.002, .0068) * bow * exp(-dot(h, h));
		b = texture(night, fold(s)).rgb;
		vec2 e = (s - vec2(.4545, .4283)) * vec2(1672., 941.);
		float wink = step(.965, sin(time * 1.37) * sin(time * .61 + 1.));
		b = mix(b, vec3(.035, .03, .05), wink * smoothstep(8., 5., length(e)));
		b *= 1. + near * clamp(slope(s, to), -.35, .6);
		vec2 g = (s - vec2(.5015, .62)) * vec2(1.777, 1.);
		b.r += b.r * .34 * pulse * exp(-dot(g, g) * 9.);
		// Lamps in the valley.
		b += b * smoothstep(.45, .8, b.r - b.b) * smoothstep(.5, .42, s.y) * .5 * (haze(s * 90. + time * 1.4) - .4);
	}
	ink = vec4(mix(a, b, open), 1.);
}`;

export type Loft = Awaited<ReturnType<typeof createLoft>>;

async function createLoft() {
	const files = await Promise.all([picture(negative('kruk')), picture(negative('night')), picture(map)]);
	await breath();
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	const stage = projector(canvas, false);
	const cloth = document.createElement('canvas');
	cloth.width = 256;
	cloth.height = 144;
	const pen = cloth.getContext('2d')!;
	const rubbed = new CanvasTexture(cloth);
	rubbed.colorSpace = NoColorSpace;
	rubbed.flipY = false;
	rubbed.generateMipmaps = false;
	rubbed.minFilter = LinearFilter;
	const u = {
		day: { value: files[0] },
		night: { value: files[1] },
		map: { value: files[2] },
		rubbed: { value: rubbed },
		size: { value: new Vector2(64, 36) },
		lean: { value: new Vector2() },
		lamp: { value: new Vector2(0.5, 0.4) },
		zoom: { value: 1 },
		time: { value: 0 },
		full: { value: 0 }
	};
	const scene = new Scene();
	const camera = new Camera();
	const room = new Mesh(new PlaneGeometry(1, 1), paint(u, 'in vec3 position; void main() { gl_Position = vec4(position.xy * 2., 0, 1); }', inside, true));

	const count = 90;
	const seeds = Float32Array.from({ length: count * 3 }, Math.random);
	const motes = new BufferGeometry();
	motes.setAttribute('position', new BufferAttribute(seeds, 3));
	const dust = paint(
		u,
		/* glsl */ `
		uniform vec2 size;
		in vec3 position;
		out vec4 tint;
		${lens}
		void main() {
			float near = position.z;
			vec2 at = vec2(fract(position.x + time * .006 * (.4 + near) + .018 * sin(time * .3 + position.y * 30.)), fract(position.y - time * .004 * (.3 + near) + .014 * sin(time * .41 + position.x * 40.)));
			at = .5 + (at - .5) * 1.16 + lean * -vec2(.03, .021) * (near * 1.5 - .5);
			float open = clear(at);
			// By day they show where the sun comes in, by night over the ruby.
			vec2 d = (at - vec2(.5, .47)) * vec2(1.5, 1.6);
			float glint = .35 + .65 * pow(.5 + .5 * sin(time * (.5 + position.x) + position.y * 50.), 3.);
			float a = glint * exp(-dot(d, d) * 2.6) * mix(.6, .75, open);
			tint = vec4(mix(vec3(1., .86, .58), vec3(1., .42, .3), open) * a, 0.);
			gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0, 1);
			gl_PointSize = size.y / 941. * (2.2 + 7. * near * near * near);
		}`,
		/* glsl */ `
		in vec4 tint;
		out vec4 ink;
		void main() { ink = tint * smoothstep(.5, .1, length(gl_PointCoord - .5)); }`
	);
	dust.blending = AdditiveBlending;
	dust.premultipliedAlpha = true;
	const specks = new Points(motes, dust);
	room.frustumCulled = specks.frustumCulled = false;
	scene.add(room, specks);
	room.renderOrder = 0;
	specks.renderOrder = 1;

	for (const file of [...files, rubbed]) {
		await breath();
		stage.initTexture(file);
	}
	await rehearse(stage, scene, camera, scene.children);

	let last = 0;
	let near = 0;
	let whole = 0;
	let wish = { x: 0, y: 0 };
	let mending = false;
	return {
		canvas,
		size() {
			const box = canvas.parentElement!;
			// The room zooms in as a whole while it opens, so the box is asked, not measured on screen.
			const w = box.offsetWidth;
			const fine = Math.min(devicePixelRatio || 1, 1.5, 1920 / w);
			stage.setSize(Math.round(w * fine), Math.round(box.offsetHeight * fine), false);
			u.size.value.set(canvas.width, canvas.height);
		},
		/** The visitor's hand, 0 to 1 across the picture. */
		lean(x: number, y: number) {
			wish = { x: Math.max(-1, Math.min(1, x * 2 - 1)), y: Math.max(-1, Math.min(1, y * 2 - 1)) };
		},
		/** A fingertip on the glass, in the 896x504 of the room's own rubbing. */
		rub(x: number, y: number) {
			const k = 256 / 896;
			const edge = pen.createRadialGradient(x * k, y * k, 16 * k, x * k, y * k, 66 * k);
			edge.addColorStop(0, 'black');
			edge.addColorStop(1, 'transparent');
			pen.fillStyle = edge;
			pen.fillRect((x - 66) * k, (y - 66) * k, 132 * k, 132 * k);
			rubbed.needsUpdate = true;
		},
		night(on: boolean) {
			if (whole && !on) mending = true;
			whole = on ? 1 : 0;
		},
		/** As it was found. */
		reset(on: boolean) {
			pen.clearRect(0, 0, 256, 144);
			rubbed.needsUpdate = true;
			mending = false;
			near = last = 0;
			whole = u.full.value = on ? 1 : 0;
			wish = { x: 0, y: 0 };
			u.lean.value.set(0, 0);
		},
		draw(now: number, moving: boolean) {
			const dt = moving && last ? Math.min(0.05, (now - last) / 1000) : 0;
			last = now;
			const go = (from: number, to: number, pace: number) => (moving ? to + (from - to) * Math.exp(-pace * dt) : to);
			if (mending) {
				// The night was whole; what had been rubbed goes with it.
				pen.clearRect(0, 0, 256, 144);
				rubbed.needsUpdate = true;
				mending = false;
			}
			u.time.value += dt;
			u.full.value = go(u.full.value, whole, 6);
			if (Math.abs(u.full.value - whole) < 0.002) u.full.value = whole;
			near = go(near, 1, 1.3);
			u.zoom.value = 1 + 0.07 * near;
			const { x, y } = u.lean.value;
			u.lean.value.set(go(x, moving ? wish.x : 0, 4.5), go(y, moving ? wish.y : 0, 4.5));
			u.lamp.value.set(0.5 + u.lean.value.x / 2, 0.5 + u.lean.value.y / 2);
			stage.render(scene, camera);
		}
	};
}

let made: Promise<Loft> | undefined;
/** The one loft there is. A visitor at the door is reason enough to start. */
export function loft() {
	made ??= createLoft().catch((error) => {
		made = undefined;
		throw error;
	});
	return made;
}
