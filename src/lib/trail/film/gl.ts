// What the hillside and the clock loft share: pictures as raw colour, shaders that write
// raw colour, and a way to do every first-time job before anybody is looking.
import { type Camera, GLSL3, LinearFilter, LinearSRGBColorSpace, MirroredRepeatWrapping, NoBlending, NoColorSpace, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Texture, WebGLRenderer, type Scene, type IUniform } from 'three';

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

/** Room for the browser between two heavy jobs: a frame or two of its own, and then a quiet moment. */
export const breath = () => new Promise<void>((go) => setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(() => go(), { timeout: 400 }) : go()), 40));

/**
 * Every first time happens here, a piece at a time and unseen: pictures go to the graphics
 * card, each shader is built and draws once. Throws if any of it did not work.
 */
export async function rehearse(renderer: WebGLRenderer, scene: Scene, camera: Camera, textures: Texture[]) {
	for (const texture of textures) {
		await breath();
		renderer.initTexture(texture);
	}
	renderer.setSize(64, 36, false);
	const shown = scene.children.map((one) => one.visible);
	const alone = (which?: number) => scene.children.forEach((one, i) => (one.visible = which === undefined ? shown[i]! : i === which));
	for (const [i, one] of scene.children.entries()) {
		await breath();
		await renderer.compileAsync(one, camera, scene);
		await breath();
		alone(i);
		renderer.render(scene, camera);
		alone();
	}
	await breath();
	const gl = renderer.getContext();
	if (gl.isContextLost() || gl.getError()) throw new Error('The graphics card could not draw it.');
}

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
