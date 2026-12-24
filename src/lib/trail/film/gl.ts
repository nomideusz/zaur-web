// What the hillside and the clock loft share: pictures as raw colour, shaders that write
// raw colour, and a way to do every first-time job before anybody is looking.
import { type Camera, GLSL3, LinearFilter, LinearSRGBColorSpace, type Mesh, MirroredRepeatWrapping, NoBlending, NoColorSpace, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Texture, WebGLRenderer, WebGLRenderTarget, type Object3D, type Scene, type IUniform } from 'three';

export type Uniforms = Record<string, IUniform>;

/** A picture decoded off the main thread. Its colours are the file's own, untouched. */
export async function picture(url: string, alpha = false) {
	const answer = await fetch(url);
	if (!answer.ok) throw new Error(`${answer.status} ${url}`);
	const bitmap = await createImageBitmap(await answer.blob(), { premultiplyAlpha: alpha ? 'premultiply' : 'none', colorSpaceConversion: 'none' });
	const texture = new Texture(bitmap);
	texture.colorSpace = NoColorSpace;
	texture.flipY = false;
	texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
	// Only the bird is ever drawn much smaller than its picture.
	texture.generateMipmaps = alpha;
	if (!alpha) texture.minFilter = LinearFilter;
	texture.needsUpdate = true;
	return texture;
}

export function paint(uniforms: Uniforms, vertexShader: string, fragmentShader: string, solid = false) {
	return new RawShaderMaterial({
		glslVersion: GLSL3,
		uniforms,
		vertexShader: `precision highp float;\n${vertexShader}`,
		fragmentShader: `precision highp float;\nprecision highp int;\n${fragmentShader}`,
		depthTest: false,
		depthWrite: false,
		side: DoubleSide,
		transparent: !solid,
		// Everything arrives multiplied by its own alpha, so soft edges never go dark.
		blending: solid ? NoBlending : CustomBlending,
		blendSrc: OneFactor,
		blendDst: OneMinusSrcAlphaFactor
	});
}

export function projector(canvas: HTMLCanvasElement, alpha: boolean) {
	const renderer = new WebGLRenderer({ canvas, alpha, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
	renderer.outputColorSpace = LinearSRGBColorSpace;
	renderer.setClearColor(0, 0);
	// Asking a shader how it is doing makes the page wait for it. `rehearse` asks once, at the end.
	renderer.debug.checkShaderErrors = false;
	return renderer;
}

/** Room for the browser between two heavy jobs: a frame of its own, and then a quiet moment. */
export const breath = () => new Promise<void>((go) => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => go(), { timeout: 150 }) : go()), 16));

/**
 * Every first time happens here, a piece at a time and out of sight: the shaders are built
 * side by side while the page goes on, and then each draws once into a corner of memory.
 * Throws if any of it did not work. `patient`: only while nobody is walking, for what the
 * card needs a tenth of a second to take in.
 */
export async function rehearse(renderer: WebGLRenderer, scene: Scene, camera: Camera, objects: Object3D[], patient = false) {
	const known = (built.get(renderer) ?? built.set(renderer, new Set()).get(renderer))!;
	const fresh = objects.filter((one) => {
		// Things that look alike share one shader.
		const { vertexShader, fragmentShader } = (one as Mesh).material as RawShaderMaterial;
		return !known.has(vertexShader + fragmentShader) && known.add(vertexShader + fragmentShader);
	});
	const ready: Promise<unknown>[] = [];
	for (const one of fresh) {
		await breath();
		ready.push(renderer.compileAsync(one, camera, scene));
	}
	const gl = renderer.getContext();
	const corner = new WebGLRenderTarget(64, 36, { depthBuffer: false });
	let wrong = 0;
	// A busy card has now and then refused a drawing it could do a moment later: it may try twice.
	for (let tries = 0; tries < 2; tries++) {
		for (const [i, one] of fresh.entries()) {
			await ready[i];
			await (patient ? standing() : breath());
			// In one go, so whatever is on the screen by now does not notice.
			const shown = scene.children.map((other) => other.visible);
			for (const other of scene.children) other.visible = other === one;
			renderer.setRenderTarget(corner);
			renderer.render(scene, camera);
			renderer.setRenderTarget(null);
			scene.children.forEach((other, k) => (other.visible = shown[k]!));
		}
		await finished(gl);
		wrong = gl.getError();
		if (!wrong || gl.isContextLost()) break;
	}
	corner.dispose();
	if (gl.isContextLost() || wrong) {
		const broken = (renderer.info.programs ?? []).map(({ program }) => program as WebGLProgram).filter((one) => !gl.getProgramParameter(one, gl.LINK_STATUS));
		throw new Error(`The graphics card could not draw it (${wrong}, ${broken.length} shaders broken). ${broken.map((one) => gl.getProgramInfoLog(one)).join(' ')}`);
	}
}

let walked = -Infinity;
if (typeof addEventListener === 'function') addEventListener('scroll', () => (walked = performance.now()), { passive: true });
/** A quiet moment in which the page has not been scrolled for a while. */
async function standing() {
	do await breath();
	while (performance.now() - walked < 260);
}

/** When the card has done what it was asked. Any question before that keeps the whole page waiting. */
async function finished(gl: WebGLRenderingContext | WebGL2RenderingContext) {
	await breath();
	if (!('fenceSync' in gl)) return;
	const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
	if (!done) return;
	gl.flush();
	for (let i = 0; i < 100 && gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost(); i++) await breath();
	gl.deleteSync(done);
}

const built = new WeakMap<WebGLRenderer, Set<string>>();

export const quad = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4(position.xy * 2., 0, 1); }`;

/**
 * Where a point of the screen lies in the picture, and how much of this scene is seen there.
 * The scene coming in from the east (seam.z 1) has a soft edge; the one it covers (-1) is
 * whole, and is not drawn at all where it is out of sight.
 */
export const lens = /* glsl */ `
uniform vec2 view, sway;
uniform vec4 pic, seam;
uniform float dpr, dusk, time, cap, upright;
vec2 spot(vec2 at) { return (at - pic.xy) / pic.zw; }
float edge(float x) {
	float f = (x - seam.x) / seam.y;
	if (seam.z < 0.) return f < 1. ? 1. : 0.;
	float a = f < .2 ? f * .5 : f < .5 ? .1 + (f - .2) / .3 * .4 : f < .8 ? .5 + (f - .5) / .3 * .4 : .9 + (f - .8) * .5;
	return seam.z > 0. ? clamp(a, 0., 1.) : 1.;
}
vec4 place(vec2 at) { return vec4(at.x / view.x * 2. - 1., 1. - at.y / view.y * 2., 0, 1); }`;

/** Past its edges a picture is its own mirror. */
export const fold = 'vec2 fold(vec2 u) { return 1. - abs(mod(u, 2.) - 1.); }';

/**
 * Looks at a flat picture from a little to the side. For a point of the screen it walks from
 * the nearest depth to the farthest and stops at the first thing it meets, so a near thing
 * hides what is behind it. `push` is how far something at depth 1 has moved, in the picture.
 */
export const relief = /* glsl */ `
vec3 meet(vec2 u, vec2 push, float still) {
	float n = 1., before = 1., was = 1.;
	const float steps = 18.;
	vec2 s = u;
	for (float i = 0.; i <= steps; i++) {
		n = 1. - i / steps;
		s = u - push * (n - still);
		float d = depthAt(s);
		if (d >= n) {
			float over = d - n, under = before - was;
			n = mix(n, before, clamp(over / max(over + under, 1e-4), 0., 1.));
			break;
		}
		before = n;
		was = d;
	}
	return vec3(u - push * (n - still), n);
}`;

export const noise = /* glsl */ `
float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float haze(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3. - 2. * f);
	return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + 1.), f.x), f.y);
}`;
