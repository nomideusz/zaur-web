// What somebody can pick up: nine small things, made here and not painted, so they can be
// turned round in the hand. They are lit the way the rooms are, with one warm lamp at the
// upper left and the blue of the evening from the right.
import {
	BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, GLSL3, Group, LatheGeometry, LinearSRGBColorSpace, Mesh, Path, PerspectiveCamera,
	Quaternion, RawShaderMaterial, Scene, Shape, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, WebGLRenderer, Euler, CustomBlending, OneFactor, OneMinusSrcAlphaFactor
} from 'three';
import { figure } from '../play/figure';
import type { Item } from '../play/quest';

const vertex = /* glsl */ `precision highp float;
in vec3 position, normal;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
out vec3 n, v, p;
void main() {
	vec4 at = modelViewMatrix * vec4(position, 1.);
	n = normalMatrix * normal;
	v = -at.xyz;
	p = position;
	gl_Position = projectionMatrix * at;
}`;
const fragment = /* glsl */ `precision highp float;
uniform vec3 base;
uniform float metal, rough, worn, clear, shine, time;
in vec3 n, v, p;
out vec4 ink;
float dice(vec3 q) { q = fract(q * vec3(.1031, .103, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.x + q.y) * q.z); }
float haze(vec3 q) {
	vec3 i = floor(q), f = fract(q);
	f = f * f * (3. - 2. * f);
	return mix(mix(mix(dice(i), dice(i + vec3(1,0,0)), f.x), mix(dice(i + vec3(0,1,0)), dice(i + vec3(1,1,0)), f.x), f.y),
		mix(mix(dice(i + vec3(0,0,1)), dice(i + vec3(1,0,1)), f.x), mix(dice(i + vec3(0,1,1)), dice(i + 1.), f.x), f.y), f.z);
}
/** The room it is held up in. */
vec3 room(vec3 r, float soft) {
	vec3 lamp = normalize(vec3(-.55, .72, .42));
	vec3 c = mix(vec3(.05, .035, .025), vec3(.05, .13, .15), smoothstep(-.5, .7, r.y + r.x * .4));
	float glow = max(dot(r, lamp), 0.);
	c += vec3(1., .74, .42) * (pow(glow, mix(60., 3., soft)) * mix(2.6, .75, soft) + pow(glow, 4.) * .32);
	c += vec3(.16, .42, .5) * pow(max(dot(r, normalize(vec3(.95, .1, .1))), 0.), mix(9., 2.5, soft)) * .8;
	// A window, and the edge of the table.
	c += vec3(.32, .5, .52) * smoothstep(.09, .03, abs(r.x - .42)) * smoothstep(.5, .3, abs(r.y - .3)) * (1. - soft) * .5;
	c += vec3(.36, .2, .09) * smoothstep(-.15, -.6, r.y) * .5;
	return c;
}
void main() {
	vec3 m = normalize(n), e = normalize(v);
	if (dot(m, e) < 0.) m = -m;
	float age = haze(p * 7.) * .55 + haze(p * 23.) * .3 + haze(p * 61.) * .15;
	float dirt = worn * smoothstep(.38, .72, age);
	m = normalize(m + (vec3(haze(p * 31.), haze(p * 31. + 9.), haze(p * 31. + 17.)) - .5) * .13 * worn);
	vec3 r = reflect(-e, m);
	float edge = pow(1. - max(dot(m, e), 0.), 4.);
	float soft = clamp(rough + dirt * .4, 0., 1.);
	vec3 c = base * mix(1., .45, dirt);
	vec3 seen = metal > .5 ? c * room(r, soft) * 1.75 + c * room(m, 1.) * .3 + c * vec3(.62, .48, .32) * pow(max(dot(m, normalize(vec3(-.35, .5, .8))), 0.), 2.) : c * (room(m, 1.) * 1.1 + vec3(.6, .47, .33) * pow(max(dot(m, normalize(vec3(-.35, .5, .8))), 0.), 1.4) + .04) + room(r, soft) * (.05 + .5 * edge);
	seen += base * shine * (.85 + .15 * sin(time * 9.) * sin(time * 5.3));
	float a = 1.;
	if (clear > 0.) {
		a = clamp(clear * .12 + edge * .75 + dot(room(r, .05), vec3(.4)) * .5, 0., 1.);
		seen = room(r, .04) * 1.2 + base * .12;
	}
	seen = seen / (1. + seen * .32) * 1.18;
	seen += (dice(vec3(gl_FragCoord.xy, floor(time * 12.))) - .5) * .045;
	// Shadows on this film are a little green.
	seen = max(seen, 0.) + vec3(.004, .014, .014);
	ink = vec4(seen * a, a);
}`;

type Skin = { base: [number, number, number]; metal?: number; rough?: number; worn?: number; clear?: number; shine?: number };
const clock = { value: 0 };
const paint = ({ base, metal = 0, rough = 0.6, worn = 0.6, clear = 0, shine = 0 }: Skin) =>
	new RawShaderMaterial({
		glslVersion: GLSL3,
		vertexShader: vertex,
		fragmentShader: fragment,
		side: DoubleSide,
		transparent: clear > 0,
		depthWrite: !clear,
		blending: CustomBlending,
		blendSrc: OneFactor,
		blendDst: OneMinusSrcAlphaFactor,
		uniforms: { base: { value: base }, metal: { value: metal }, rough: { value: rough }, worn: { value: worn }, clear: { value: clear }, shine: { value: shine }, time: clock }
	});
const brass = () => paint({ base: [0.98, 0.69, 0.3], metal: 1, rough: 0.28, worn: 0.8 });
const steel = () => paint({ base: [0.72, 0.76, 0.76], metal: 1, rough: 0.3, worn: 0.6 });
const dull = () => paint({ base: [0.44, 0.45, 0.43], metal: 1, rough: 0.35, worn: 1 });
const red = () => paint({ base: [0.86, 0.15, 0.08], rough: 0.32, worn: 0.5 });
const glass = () => paint({ base: [0.75, 0.9, 0.88], clear: 1, worn: 0 });
const black = () => paint({ base: [0.09, 0.075, 0.07], rough: 0.35, worn: 0.4 });

const { PI, cos, sin } = Math;
const mesh = (shape: BufferGeometry, skin: RawShaderMaterial, x = 0, y = 0, z = 0, turn: [number, number, number] = [0, 0, 0]) => {
	const one = new Mesh(shape, skin);
	one.position.set(x, y, z);
	one.rotation.set(...turn);
	return one;
};
const cut = (shape: Shape, depth: number, bevel = 0.02) => {
	const body = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 40 });
	return body.translate(0, 0, -depth / 2);
};
const ring = (x: number, y: number, r: number) => new Path().absarc(x, y, r, 0, PI * 2, true);
const turned = (points: [number, number][], parts = 48) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), parts);
const heart = <T extends Path>(path: T, k: number, y0: number) => {
	path.moveTo(0, y0 - 0.62 * k);
	path.bezierCurveTo(-0.95 * k, y0 + 0.02 * k, -0.72 * k, y0 + 0.78 * k, 0, y0 + 0.32 * k);
	path.bezierCurveTo(0.72 * k, y0 + 0.78 * k, 0.95 * k, y0 + 0.02 * k, 0, y0 - 0.62 * k);
	return path;
};

const make: Record<Item, () => Group> = {
	key() {
		const all = new Group();
		const skin = brass();
		const bow = heart(new Shape(), 0.62, 0.72);
		bow.holes.push(heart(new Path(), 0.38, 0.73));
		all.add(mesh(cut(bow, 0.09, 0.035), skin));
		all.add(mesh(new CylinderGeometry(0.068, 0.068, 1.42, 24), skin, 0, -0.36));
		for (const [y, r] of [[0.31, 0.12], [0.22, 0.095], [-1.06, 0.085]] as const) all.add(mesh(new TorusGeometry(r, 0.036, 12, 32), skin, 0, y, 0, [PI / 2, 0, 0]));
		const bit = new Shape();
		for (const [i, [x, y]] of ([[0, -0.98], [0.42, -0.98], [0.42, -0.86], [0.27, -0.86], [0.27, -0.79], [0.42, -0.79], [0.42, -0.68], [0.33, -0.68], [0.33, -0.6], [0, -0.6]] as const).entries()) i ? bit.lineTo(x, y) : bit.moveTo(x, y);
		all.add(mesh(cut(bit, 0.055, 0.012), skin));
		return all;
	},
	cog() {
		const all = new Group();
		const teeth = 26;
		const shape = new Shape();
		for (let i = 0; i < teeth; i++) {
			for (const [k, r] of [[-0.36, 0.86], [-0.2, 1], [0.2, 1], [0.36, 0.86]] as const) {
				const a = ((i + k) / teeth) * PI * 2;
				i || k > -0.3 ? shape.lineTo(cos(a) * r, sin(a) * r) : shape.moveTo(cos(a) * r, sin(a) * r);
			}
		}
		shape.closePath();
		for (let i = 0; i < 5; i++) {
			const from = (i / 5) * PI * 2 + 0.13;
			const to = ((i + 1) / 5) * PI * 2 - 0.13;
			const hole = new Path().absarc(0, 0, 0.7, from, to, false);
			hole.absarc(0, 0, 0.3, to - 0.12, from + 0.12, true);
			hole.closePath();
			shape.holes.push(hole);
		}
		shape.holes.push(ring(0, 0, 0.1));
		all.add(mesh(cut(shape, 0.13, 0.018), brass()));
		const hub = new Shape().absarc(0, 0, 0.21, 0, PI * 2, false);
		hub.holes.push(ring(0, 0, 0.1));
		all.add(mesh(cut(hub, 0.3, 0.02), brass()));
		return all;
	},
	crank() {
		const all = new Group();
		const socket = new Shape().absarc(0, 0, 0.24, 0, PI * 2, false);
		const square = new Path();
		for (const [i, [x, y]] of ([[-0.11, -0.11], [-0.11, 0.11], [0.11, 0.11], [0.11, -0.11]] as const).entries()) i ? square.lineTo(x, y) : square.moveTo(x, y);
		square.closePath();
		socket.holes.push(square);
		all.add(mesh(cut(socket, 0.5, 0.025), brass(), -0.72, -0.62, 0));
		// The arm swings out in a bow, and is thinnest in the middle.
		const arm = new Shape();
		arm.moveTo(-0.55, -0.74);
		arm.bezierCurveTo(0.2, -0.92, 0.86, -0.3, 0.84, 0.62);
		arm.absarc(0.72, 0.66, 0.13, 0, PI, false);
		arm.bezierCurveTo(0.62, -0.1, 0.12, -0.66, -0.6, -0.5);
		arm.closePath();
		all.add(mesh(cut(arm, 0.08, 0.03), dull()));
		all.add(mesh(new CylinderGeometry(0.1, 0.1, 0.05, 32), brass(), 0.72, 0.66, 0.1, [PI / 2, 0, 0]));
		all.add(mesh(new CylinderGeometry(0.05, 0.06, 0.24, 20), dull(), 0.72, 0.66, 0.2, [PI / 2, 0, 0]));
		all.add(mesh(new SphereGeometry(0.23, 40, 30), red(), 0.72, 0.66, 0.46));
		return all;
	},
	mirror() {
		const all = new Group();
		const frame = new Shape().absellipse(0, 0.42, 0.62, 0.74, 0, PI * 2, false);
		frame.holes.push(new Path().absellipse(0, 0.42, 0.5, 0.62, 0, PI * 2, true));
		all.add(mesh(cut(frame, 0.08, 0.04), paint({ base: [0.9, 0.86, 0.74], metal: 1, rough: 0.25, worn: 0.9 })));
		const face = new Shape().absellipse(0, 0.42, 0.52, 0.64, 0, PI * 2, false);
		all.add(mesh(cut(face, 0.01, 0), paint({ base: [0.92, 1, 1], metal: 1, rough: 0.02, worn: 0 }), 0, 0, 0.03));
		all.add(mesh(cut(face, 0.02, 0.01), paint({ base: [0.9, 0.86, 0.74], metal: 1, rough: 0.4, worn: 1 }), 0, 0, -0.03));
		all.add(mesh(cut(heart(new Shape(), 0.26, 0.45), 0.02, 0.012), red(), 0, 0, -0.07));
		all.add(mesh(turned([[0, -1.2], [0.07, -1.19], [0.1, -1.12], [0.06, -1.02], [0.075, -0.8], [0.055, -0.55], [0.1, -0.42], [0.07, -0.34], [0, -0.3]]), paint({ base: [0.9, 0.86, 0.74], metal: 1, rough: 0.25, worn: 0.9 })));
		for (let i = 0; i < 26; i++) {
			const a = (i / 26) * PI * 2;
			all.add(mesh(new SphereGeometry(0.035, 12, 10), brass(), cos(a) * 0.67, 0.42 + sin(a) * 0.79));
		}
		return all;
	},
	valve() {
		const all = new Group();
		all.add(mesh(new CylinderGeometry(0.34, 0.38, 0.36, 40), black(), 0, -0.86));
		all.add(mesh(new TorusGeometry(0.36, 0.03, 12, 40), brass(), 0, -0.68, 0, [PI / 2, 0, 0]));
		for (let i = 0; i < 6; i++) all.add(mesh(new CylinderGeometry(0.03, 0.03, 0.22, 10), brass(), cos((i / 6) * PI * 2) * 0.22, -1.12, sin((i / 6) * PI * 2) * 0.22));
		all.add(mesh(new CylinderGeometry(0.15, 0.15, 0.62, 24, 1, true), steel(), 0, -0.1));
		for (const y of [-0.44, 0.24]) all.add(mesh(new CylinderGeometry(0.27, 0.27, 0.03, 32), paint({ base: [0.85, 0.84, 0.78], rough: 0.5 }), 0, y));
		for (const x of [-0.22, 0.22]) all.add(mesh(new CylinderGeometry(0.014, 0.014, 1.1, 8), steel(), x, -0.12));
		const wire = new CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => new Vector3(0.09 * cos(i * 1.3), 0.3 + i * 0.011, 0.09 * sin(i * 1.3))));
		all.add(mesh(new TubeGeometry(wire, 160, 0.012, 6), paint({ base: [1, 0.55, 0.2], shine: 0.9, worn: 0 })));
		all.add(mesh(turned([[0.33, -0.68], [0.37, -0.5], [0.38, 0.1], [0.36, 0.42], [0.27, 0.66], [0.12, 0.8], [0.05, 0.9], [0, 0.93]], 64), glass()));
		return all;
	},
	reel() {
		const all = new Group();
		const side = new Shape().absarc(0, 0, 1, 0, PI * 2, false);
		for (let i = 0; i < 5; i++) side.holes.push(ring(cos((i / 5) * PI * 2 + 0.3) * 0.57, sin((i / 5) * PI * 2 + 0.3) * 0.57, 0.25));
		side.holes.push(ring(0, 0, 0.07));
		for (const z of [-0.17, 0.17]) all.add(mesh(cut(side, 0.025, 0.012), steel(), 0, 0, z));
		all.add(mesh(new CylinderGeometry(0.84, 0.84, 0.27, 72, 1, true), paint({ base: [0.17, 0.08, 0.05], rough: 0.25, worn: 0.3 }), 0, 0, 0, [PI / 2, 0, 0]));
		all.add(mesh(new CylinderGeometry(0.2, 0.2, 0.42, 40), red(), 0, 0, 0, [PI / 2, 0, 0]));
		all.add(mesh(new CylinderGeometry(0.07, 0.07, 0.46, 24), black(), 0, 0, 0, [PI / 2, 0, 0]));
		return all;
	},
	poppy() {
		const all = new Group();
		const petal = (turn: number, lift: number, wide: number) => {
			const spots: number[] = [];
			const cells: number[] = [];
			const n = 22;
			for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
				const a = (i / n - 0.5) * wide;
				const r = j / n;
				const crease = 0.045 * sin(a * 16 + turn) * r * r + 0.03 * sin(a * 37) * r ** 4;
				const out = r * (0.82 + 0.06 * sin(a * 9 + turn * 3));
				spots.push(sin(a) * out, lift * r ** 1.6 * 0.72 + crease, cos(a) * out);
			}
			for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
				const k = j * (n + 1) + i;
				cells.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
			}
			const shape = new BufferGeometry();
			shape.setAttribute('position', new Float32BufferAttribute(spots, 3));
			shape.setIndex(cells);
			shape.computeVertexNormals();
			return mesh(shape, paint({ base: [0.93, 0.13, 0.05], rough: 0.8, worn: 0.25, shine: 0.1 }), 0, 0.42, 0, [0, turn, 0]);
		};
		const flower = new Group();
		for (const [turn, lift, wide] of [[0.2, 0.75, 2.1], [PI + 0.1, 0.8, 2.1], [PI / 2, 1.05, 1.9], [-PI / 2 + 0.2, 1, 1.9]] as const) flower.add(petal(turn, lift, wide));
		flower.add(mesh(new SphereGeometry(0.15, 24, 18), paint({ base: [0.16, 0.2, 0.1], rough: 0.7 }), 0, 0.55));
		for (let i = 0; i < 28; i++) {
			const a = i * 2.4;
			flower.add(mesh(new SphereGeometry(0.026, 8, 6), black(), cos(a) * (0.2 + (i % 3) * 0.035), 0.6 + (i % 4) * 0.03, sin(a) * (0.2 + (i % 3) * 0.035)));
		}
		flower.rotation.set(0.72, 0, -0.12);
		flower.position.set(0.02, 0.02, 0.06);
		flower.scale.setScalar(0.86);
		all.add(flower);
		const stem = new CatmullRomCurve3([new Vector3(0, 0.42, 0.3), new Vector3(0.02, 0.1, 0.05), new Vector3(0.12, -0.5, 0), new Vector3(0, -1.25, 0)]);
		all.add(mesh(new TubeGeometry(stem, 40, 0.028, 10), paint({ base: [0.36, 0.52, 0.2], rough: 0.7 })));
		all.position.y = -0.12;
		return all;
	},
	card() {
		const all = new Group();
		const w = 1.08;
		const shape = new Shape();
		for (const [i, [x, y]] of ([[-w, -0.8], [w, -0.8], [w, 0.56], [w - 0.24, 0.8], [-w, 0.8]] as const).entries()) i ? shape.lineTo(x, y) : shape.moveTo(x, y);
		shape.closePath();
		for (const [x, y] of figure) shape.holes.push(ring((x / 100 - 0.5) * 1.6, (0.5 - y / 100) * 1.16, 0.052));
		for (let i = 0; i < 15; i++) shape.holes.push(ring(-w + 0.13 + i * 0.136, -0.7, 0.022));
		all.add(mesh(cut(shape, 0.02, 0.004), paint({ base: [0.93, 0.8, 0.56], rough: 0.95, worn: 0.35 })));
		all.add(mesh(new BoxGeometry(w * 2 - 0.02, 0.05, 0.024), red(), 0, -0.6, 0.004));
		return all;
	},
	flame() {
		const all = new Group();
		const skin = brass();
		all.add(mesh(turned([[0, -1], [0.5, -1], [0.52, -0.94], [0.44, -0.88], [0.4, -0.72], [0.46, -0.66], [0, -0.66]]), skin));
		all.add(mesh(turned([[0.45, 0.42], [0.48, 0.47], [0.3, 0.62], [0.24, 0.78], [0.12, 0.84], [0.1, 0.92], [0, 0.93]]), skin));
		for (let i = 0; i < 4; i++) all.add(mesh(new CylinderGeometry(0.022, 0.022, 1.12, 10), skin, cos((i / 4) * PI * 2 + 0.4) * 0.42, -0.11, sin((i / 4) * PI * 2 + 0.4) * 0.42));
		all.add(mesh(new TorusGeometry(0.42, 0.018, 8, 40), skin, 0, -0.1, 0, [PI / 2, 0, 0]));
		all.add(mesh(new TorusGeometry(0.2, 0.026, 12, 40), skin, 0, 1.1));
		all.add(mesh(new CylinderGeometry(0.06, 0.07, 0.2, 20), black(), 0, -0.56));
		all.add(mesh(turned([[0, -0.48], [0.07, -0.42], [0.11, -0.3], [0.09, -0.12], [0.035, 0.08], [0, 0.2]], 24), paint({ base: [1, 0.66, 0.22], shine: 1.7, worn: 0 })));
		all.add(mesh(turned([[0.33, -0.66], [0.38, -0.4], [0.38, 0.1], [0.32, 0.42]], 56), glass()));
		return all;
	}
};
/** How each is held at first: a little to the side, so there is something to turn to. */
const held: Record<Item, [number, number, number]> = {
	key: [0.25, 0.5, 0.55], crank: [-0.35, -0.55, 0.05], mirror: [0.05, -0.45, 0.22], cog: [0.3, 0.55, 0.1], valve: [0.22, 0.3, 0.2],
	reel: [0.2, -0.6, 0], poppy: [0.1, 0.3, 0.12], card: [-0.12, 0.4, -0.08], flame: [0.22, 0.4, 0]
};

export function createHand(canvas: HTMLCanvasElement) {
	const stage = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
	stage.outputColorSpace = LinearSRGBColorSpace;
	stage.setClearColor(0, 0);
	const scene = new Scene();
	const camera = new PerspectiveCamera(28, 1, 0.1, 20);
	camera.position.z = 5.6;
	const made = new Map<Item, Group>();
	let thing: Group | undefined;
	let spin = { x: 0, y: 0 };
	let idle = 0;
	const twist = new Quaternion();
	return {
		size(width: number, height: number) {
			stage.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
			stage.setSize(width, height, false);
			camera.aspect = width / height;
			camera.updateProjectionMatrix();
		},
		/** `front` is for the pictures: seen straight on, about the point it turns on. */
		hold(item: Item, front?: [x: number, y: number, size?: number]) {
			if (thing) scene.remove(thing);
			thing = made.get(item) ?? make[item]();
			made.set(item, thing);
			if (front) {
				thing.scale.setScalar(front[2] ?? 1);
				thing.position.set(-front[0], -front[1], 0).multiplyScalar(front[2] ?? 1);
			}
			thing.quaternion.setFromEuler(new Euler(...(front ? ([0, 0, 0] as const) : held[item])));
			spin = { x: 0, y: 0 };
			idle = 0;
			scene.add(thing);
		},
		/** A hand goes over it: radians about the two axes of the screen. */
		turn(x: number, y: number) {
			spin = { x: x * 0.6 + spin.x * 0.4, y: y * 0.6 + spin.y * 0.4 };
			thing?.quaternion.premultiply(twist.setFromEuler(new Euler(y, x, 0)));
			idle = 0;
		},
		draw(dt: number, holding: boolean) {
			clock.value += dt;
			if (!holding && dt) {
				// It goes on turning for a moment, and then very slowly by itself.
				idle += dt;
				spin.x += ((idle > 1.4 ? 0.0045 : 0) - spin.x) * Math.min(1, dt * 2.4);
				spin.y -= spin.y * Math.min(1, dt * 2.4);
				thing?.quaternion.premultiply(twist.setFromEuler(new Euler(spin.y, spin.x, 0)));
			}
			stage.render(scene, camera);
		},
		dispose: () => stage.dispose()
	};
}
