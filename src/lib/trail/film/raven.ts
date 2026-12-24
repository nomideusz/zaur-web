// The raven. Two painted cut-outs, each on a net of points that bends where a bird bends:
// neck, jaw, breast and tail while it sits, both wings and the tail while it flies.
import { BufferAttribute, BufferGeometry, Mesh, Vector2, Vector4, type Texture } from 'three';
import { breath, paint } from './gl';
import type { Spot } from './film';

// Places on the sitting bird, in points of its 420x408 picture.
const wide = 420;
const high = 408;
const eye = { x: 90, y: 24 };

/** A net over a picture, with the thickness a bird would have there. `last` is drawn on top. */
function net(texture: Texture, cols: number, rows: number, thick: number, last: (x: number, y: number) => number) {
	const { width, height } = texture.image as ImageBitmap;
	// How far each point is from the outline, on a coarse copy.
	const w = 105;
	const h = Math.round((w * height) / width);
	const small = document.createElement('canvas');
	small.width = w;
	small.height = h;
	const pen = small.getContext('2d', { willReadFrequently: true })!;
	pen.drawImage(texture.image as ImageBitmap, 0, 0, w, h);
	const solid = pen.getImageData(0, 0, w, h).data;
	const far = new Float32Array(w * h);
	const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : far[y * w + x]);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) far[y * w + x] = solid[(y * w + x) * 4 + 3] > 100 ? Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4) : 0;
	for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) far[y * w + x] = Math.min(far[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
	const round = (u: number, v: number) => {
		let sum = 0;
		for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) sum += at(Math.round(u * (w - 1)) + a, Math.round(v * (h - 1)) + b);
		const r = Math.min(1, sum / 25 / thick);
		// Gentle at the rim, or a turned head would show the net's own teeth.
		return ((1 - (1 - r * r) ** 2) * thick) / w;
	};

	const spots: number[] = [];
	for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) spots.push(i / cols, j / rows, round(i / cols, j / rows));
	const cells: { order: number; is: number[] }[] = [];
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const k = j * (cols + 1) + i;
			cells.push({ order: last((i + 0.5) / cols, (j + 0.5) / rows), is: [k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1] });
		}
	}
	const shape = new BufferGeometry();
	shape.setAttribute('spot', new BufferAttribute(new Float32Array(spots), 3));
	shape.setIndex(cells.sort((a, b) => a.order - b.order).flatMap(({ is }) => is));
	return shape;
}

const turns = /* glsl */ `
mat3 rx(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
mat3 ry(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); }
mat3 rz(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0, -s, c, 0, 0, 0, 1); }`;

const cloth = /* glsl */ `
uniform sampler2D art;
uniform float shade, lids, seen, beak;
in vec2 uv;
in float gape;
in vec3 was, now;
out vec4 ink;
void main() {
	vec4 c = texture(art, uv);
	if (c.a < .01) discard;
	// Between the open halves of the bill there is air, and dark at the back of it.
	if (beak > .03 && gape > .08 && gape < .88) {
		if (uv.x < .13) discard;
		c.rgb = vec3(.09, .035, .03) * c.a;
	}
	// The light is painted on already. Only what the turning changes is added.
	vec3 sun = normalize(vec3(.35, -.72, .6));
	float more = dot(normalize(now), sun) - dot(normalize(was), sun);
	c.rgb *= 1. + .75 * clamp(more, -.7, 1.);
	c.rgb += c.a * vec3(.32, .25, .17) * pow(max(dot(normalize(now), normalize(sun + vec3(0, 0, 1))), 0.), 14.) * max(more, 0.);
	if (lids > 0.) {
		vec2 e = (uv * vec2(${wide}., ${high}.) - vec2(${eye.x}., ${eye.y}.)) / 9.;
		float lid = step(e.y, -1. + 2. * lids) * smoothstep(1., .78, length(e));
		c.rgb = mix(c.rgb, vec3(.21, .2, .19) * (.75 + .3 * e.y), lid);
	}
	c.rgb *= mix(vec3(1), vec3(.69, .39, .31), shade);
	ink = c * seen;
}`;

const sitting = /* glsl */ `
uniform vec2 view, foot;
uniform float size, beak, air, tail, turn, ruffle, time;
uniform vec3 head;
in vec3 spot;
out vec2 uv;
out vec3 was, now;
out float gape;
${turns}
void main() {
	uv = spot.xy;
	vec2 px = spot.xy * vec2(${wide}., ${high}.);
	vec3 p = vec3(px, spot.z * ${wide}.);
	// Rounder where it is thicker.
	float r = clamp(spot.z * 9., 0., 1.);
	vec2 out2 = normalize(px - vec2(170., 190.) + .01);
	was = normalize(vec3(out2 * (1. - r) * 1.1, .35 + r));
	vec3 n = was;

	// The lower half of the bill hangs on a hinge behind the mouth.
	float mouth = px.x > 50. ? mix(35., 39., (px.x - 50.) / 30.) : mix(42., 35., px.x / 50.);
	float jaw = step(px.x, 80.) * smoothstep(-1., 1.5, px.y - mouth) * step(px.y, 58.) * smoothstep(8., 15., px.x);
	gape = jaw;
	p = mix(p, rz(-beak) * (p - vec3(80, 40, 0)) + vec3(80, 40, 0), jaw);

	// The breast fills, and lifts everything above it a little.
	vec2 breast = (px - vec2(140., 190.)) / vec2(95., 105.);
	float full = exp(-dot(breast, breast));
	p.xy += out2 * full * air * 4.5;
	p.y -= air * 1.6 * smoothstep(330., 200., px.y);
	// Loose feathers at the throat.
	float beard = smoothstep(100., 62., px.x) * smoothstep(48., 90., px.y) * smoothstep(210., 140., px.y);
	p.x -= beard * ruffle * (6. + 2.5 * sin(px.y * .5 + time * 9.));

	// A neck, not a hinge: each point follows the head as much as it is near it.
	float follow = 1. - smoothstep(-52., 46., dot(px - vec2(128., 98.), vec2(.36, .93)));
	vec3 joint = vec3(130, 104, 0);
	mat3 look = rz(head.x * follow) * ry(head.y * follow) * rx(head.z * follow);
	p = look * (p - joint) + joint;
	n = look * n;

	float back = smoothstep(250., 400., px.x) * smoothstep(210., 300., px.y);
	p.xy += vec2(-.55, .83) * back * tail * 26.;

	// All of it, about the line it stands on.
	p.x = 188. + (p.x - 188.) * cos(turn) + p.z * sin(turn) * .4;
	now = normalize(vec3(n.x * cos(turn) + n.z * sin(turn), n.y, n.z));
	p.xy *= 1. + p.z / 1900.;
	vec2 at = foot + (p.xy - vec2(188, ${high}.)) * size / ${wide}.;
	gl_Position = vec4(at.x / view.x * 2. - 1., 1. - at.y / view.y * 2., 0, 1);
}`;

const flying = /* glsl */ `
uniform vec2 view, foot;
uniform float size, beat, reach, tilt, turn, fan;
in vec3 spot;
out vec2 uv;
out vec3 was, now;
out float gape;
${turns}
void main() {
	uv = spot.xy;
	gape = 0.;
	vec2 p = spot.xy * vec2(760., 568.) - vec2(360., 335.);
	vec2 along = vec2(.913, -.407), across = vec2(-.407, -.913);
	float a = dot(p, along), w = dot(p, across);
	// The body lies along one line; whatever is far enough from it is a wing.
	float wing = w > 0. ? smoothstep(38., 74., w) : smoothstep(44., 84., -w) * smoothstep(-128., -78., a);
	float r = max(abs(w) - 42., 0.);
	// The hand lags behind the arm, so a beat runs outwards.
	float late = r / 330.;
	float lift = reach * sin(beat - late * 1.5) * (.55 + .6 * late) + .1;
	// The near wing would cover its face on the way up.
	if (w < 0. && lift > 0.) lift *= .45;
	float bend = lift * wing;
	float flat2 = w > 0. ? 1. : -1.;
	vec3 q = vec3(along * a + across * flat2 * (abs(w) - r * wing * (1. - cos(bend))), 0.);
	float z = r * wing * sin(bend);
	// Seen from a little below and behind: up for the bird is up and a little back for us.
	q += vec3(-.16, -.74, .65) * z;
	// The tips sweep back on the way up.
	q.xy -= along * wing * late * late * 46. * max(0., cos(beat - 1.2)) * reach;
	// The tail opens and closes to steer.
	float stern = smoothstep(-110., -260., a);
	q.xy += across * w * stern * fan;
	q.xy += across * -7. * sin(beat + .5) * reach * (1. - wing);
	was = vec3(0, 0, 1);
	mat3 whole = rz(tilt) * ry(turn);
	now = whole * normalize(vec3(-across * sin(bend) * flat2 * wing, cos(bend)));
	q = whole * q;
	q.xy *= 1. + q.z / 2400.;
	vec2 at = foot + q.xy * size / 760.;
	gl_Position = vec4(at.x / view.x * 2. - 1., 1. - at.y / view.y * 2., 0, 1);
}`;

const { sin, cos, max, min, abs, atan2, exp, random, PI } = Math;
const clamp = (n: number, low: number, high: number) => min(high, max(low, n));
/** Where something is after dt seconds on its way to a goal, whatever the frame rate. */
const near = (from: number, to: number, pace: number, dt: number) => to + (from - to) * exp(-pace * dt);

export async function createRaven(sits: Texture, flies: Texture, view: Vector2) {
	const shared = { view: { value: view } };
	const still = {
		...shared,
		art: { value: sits },
		foot: { value: new Vector2() },
		size: { value: 100 },
		head: { value: new Vector4() },
		beak: { value: 0 },
		air: { value: 0 },
		tail: { value: 0 },
		turn: { value: 0 },
		ruffle: { value: 0 },
		time: { value: 0 },
		lids: { value: 0 },
		shade: { value: 0 },
		seen: { value: 1 }
	};
	const wings = {
		...shared,
		art: { value: flies },
		foot: { value: new Vector2() },
		size: { value: 100 },
		beat: { value: 0 },
		reach: { value: 0.8 },
		tilt: { value: 0 },
		turn: { value: 0 },
		fan: { value: 0 },
		lids: { value: 0 },
		beak: { value: 0 },
		shade: { value: 0 },
		seen: { value: 1 }
	};
	// The head comes last, so it passes before the breast.
	const body = net(sits, 72, 70, 24, (u, v) => (v < 0.3 && u < 0.45 ? 1 : 0));
	await breath();
	const sitter = new Mesh(
		body,
		paint(still, sitting, cloth)
	);
	const flier = new Mesh(
		net(flies, 76, 56, 14, (u, v) => u * 0.6 + v),
		paint(wings, flying, cloth)
	);
	sitter.frustumCulled = flier.frustumCulled = false;

	/** 1 sitting, 0 in the air. In between it turns round, and one picture gives way to the other edge on. */
	let landed = 1;
	/** Which way it sits: 1 as painted, -1 the other way. It hops to turn round. */
	let face = 1;
	let facing = 1;
	let since = 0;
	let head = { x: 0, y: 0, z: 0 };
	let goal = { x: 0, y: 0, z: 0 };
	let next = 0;
	let blink = 2;
	let call = -9;
	let twitch = 3;
	let beat = 0;
	let effort = 0.8;

	return {
		sitter,
		flier,
		/** Say something, briefly. */
		call(time: number) {
			if (time - call > 1.3) call = time;
		},
		/**
		 * `post` is the top of the post, `target` what it has its eye on, both on the screen;
		 * `spot` is where it flies, or nothing while it sits.
		 */
		pose(time: number, dt: number, post: { x: number; y: number; size: number }, target: { x: number; y: number }, spot: Spot, dusk: number) {
			if (spot === 'gone') {
				landed = 0;
				sitter.visible = flier.visible = false;
				return;
			}
			landed = dt ? near(landed, spot ? 0 : 1, 11, dt) : spot ? 0 : 1;
			if (abs(landed - (spot ? 0 : 1)) < 0.004) landed = spot ? 0 : 1;
			const sat = landed > 0.5;
			sitter.visible = sat;
			flier.visible = !sat && !!spot;
			still.shade.value = wings.shade.value = dusk;
			if (sat) {
				const size = post.size;
				const behindIt = (target.x - post.x) * face > size * 1.1;
				if (!behindIt || !dt) since = time;
				if (time - since > 0.55) face = -face;
				if (!dt) face = target.x - post.x > size * 1.1 ? -1 : 1;
				facing = dt ? near(facing, face, 13, dt) : face;
				const hop = 1 - facing * facing;
				still.foot.value.set(post.x, post.y - hop * size * 0.11);
				still.size.value = size;
				still.turn.value = Math.acos(clamp(facing * cos((1 - landed) * PI), -1, 1));
				still.time.value = time;
				const ex = post.x + ((eye.x - 188) / wide) * size * face;
				const ey = post.y + ((eye.y - high) / wide) * size;
				// A bird looks in jumps: it holds, and then it is already looking elsewhere.
				if (time > next || !dt) {
					const dx = (target.x - ex) * face;
					const dy = target.y - ey;
					const away = Math.hypot(dx, dy) / size;
					// Behind it: it turns its face to us, and tips its head to see over its shoulder.
					const behind = clamp(dx / (abs(dx) + abs(dy) * 0.6 + size * 0.5), -1, 1);
					const wanted = {
						x: clamp(-atan2(dy, abs(dx) + size * 0.35), -0.62, 0.42) * (behind > 0 ? 0.7 : 1),
						y: clamp(behind * 0.7 + 0.2, 0, 0.7),
						z: clamp(dy / size / 9, -0.16, 0.2) + (away < 1.4 ? 0.22 : 0)
					};
					const shift = abs(wanted.x - goal.x) + abs(wanted.y - goal.y);
					if (shift > 0.07 || time > next + 1.6) {
						const idle = shift < 0.07 && dt ? 0.13 : 0.02;
						goal = { x: wanted.x + (random() - 0.5) * idle * 2, y: wanted.y + random() * idle, z: wanted.z + (random() - 0.5) * idle * 3 };
						next = time + 0.12 + random() * (shift > 0.35 ? 0.2 : 0.5);
					}
				}
				for (const k of ['x', 'y', 'z'] as const) head[k] = dt ? near(head[k], goal[k], 19, dt) : goal[k];
				const said = time - call;
				const cry = said < 1.05 ? abs(sin((said / 0.52) * PI)) ** 0.6 : 0;
				still.beak.value = 0.36 * cry;
				still.ruffle.value = near(still.ruffle.value, said < 1.2 ? 1 : 0, 8, dt);
				still.head.value.set(head.x + 0.13 * cry, head.y, head.z, 0);
				still.air.value = 0.5 + 0.5 * sin(time * 2.1) + cry * 0.8;
				if (time > blink + 0.17) blink = time + 1.4 + random() * 4.5;
				still.lids.value = time > blink ? sin(((time - blink) / 0.17) * PI) : 0;
				if (time > twitch + 0.7) twitch = time + 3 + random() * 6;
				const flick = time > twitch ? sin(((time - twitch) / 0.7) * PI * 3) * (1 - (time - twitch) / 0.7) : 0;
				still.tail.value = flick * 0.6 + (1 - landed) * 1.4;
			} else if (spot) {
				// It works on the way up, and lets itself be carried in between.
				const carried = 0.5 + 0.5 * sin(time * 0.83 + 1);
				effort = near(effort, landed > 0.02 || spot.size < post.size * 2.4 ? 0.95 : 0.36 + 0.5 * carried, 3, dt);
				beat += dt * (5.5 + 6.5 * effort);
				wings.beat.value = beat;
				wings.reach.value = effort;
				wings.foot.value.set(spot.x, spot.y);
				wings.size.value = spot.size;
				wings.tilt.value = (spot.turn * PI) / 180 + 0.04 * sin(time * 1.3);
				wings.turn.value = landed * PI + 0.14 * cos(time * 0.9);
				wings.fan.value = 0.1 + 0.16 * sin(time * 1.1) + landed;
			}
		}
	};
}
