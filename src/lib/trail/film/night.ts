// The walk by night: a second picture over each of the first, with what is awake in it and
// the one light somebody has lit there. Nothing of it is built or fetched before it is dark.
import { Color, Mesh, NoColorSpace, type Object3D, PlaneGeometry, type Texture } from 'three';
import { figure } from '../play/figure';
import type { Scene } from '../scenes';
import type { Plate } from './film';
import { fold, lens, noise, paint, picture, quad, relief, type Uniforms } from './gl';
import { glow, televisions } from './plates';
import { windows } from './hill';

const maps = import.meta.glob('../nights/*-relief.webp', { eager: true, import: 'default' }) as Record<string, string>;

const still = 'void bend(inout vec2 s, float d) {}';
/** The one light of each stop: `lit` goes from 0 to 1. `c` is the dark picture, `s` the point in it. */
const lights: Record<string, string> = {
	top: /* glsl */ `${still} vec3 add(vec3 c, vec2 s, float d) { return c; }`,
	szkolyjogi: /* glsl */ `
	void bend(inout vec2 s, float d) {
		vec2 p = (s - vec2(.7, .455)) / vec2(.175, .135);
		float sail = exp(-pow(dot(p, p), 2.) * 1.2);
		float w = time * 1.25 - s.x * 21.;
		s.y += sail * (.009 * sin(w) + .004 * sin(w * 2.3 + s.y * 17.));
	}
	vec3 add(vec3 c, vec2 s, float d) {
		// The lantern on the last pole, and what of it reaches the cloth and the mats.
		float f = flicker(2.1) * lit;
		c += c * vec3(2.6, 1.5, .55) * f * light(s, vec4(.55, .28, .62, .62));
		c = screen(c, vec3(1., .66, .28) * .5 * f * light(s, vec4(.79, .37, .17, .25)));
		return mix(c, vec3(1., .94, .74), f * smoothstep(.1, .8, light(s, vec4(.866, .465, .02, .055))));
	}`,
	fixtar: /* glsl */ `${still}
	vec3 add(vec3 c, vec2 s, float d) {
		float cone = light(s, vec4(.69, .3, .27, .62));
		c += c * vec3(3.2, 2., .9) * lit * smoothstep(0., .7, cone);
		c = mix(c, vec3(1., .97, .84), lit * smoothstep(0., .5, light(s, vec4(.811, .452, .034, .026))));
		// Somebody is at the bench: the window glows between its bars.
		vec2 p = (s - vec2(.6265, .515)) / vec2(.081, .165);
		float pane = step(0., p.x) * step(p.x, 1.) * step(0., p.y + p.x * .05) * step(p.y, 1.);
		float bars = smoothstep(.3, .1, max(c.r, c.b));
		c += vec3(1., .62, .24) * lit * pane * mix(.12, .62 - .3 * abs(p.y - .4), bars);
		return screen(c, vec3(1., .6, .25) * .3 * lit * light(s, vec4(.56, .5, .2, .4)));
	}`,
	zaur: /* glsl */ `
	uniform float answer;
	${still}
	float room(vec2 s, vec4 box, float own) {
		vec2 p = (s - box.xy) / box.zw;
		vec2 q = smoothstep(vec2(0.), vec2(.12), p) * smoothstep(vec2(1.), vec2(.88), p);
		return q.x * q.y * smoothstep(own, own + .25, max(lit, answer)) * (.82 + .18 * haze(vec2(time * .8 + own * 40., own * 9.)));
	}
	vec3 add(vec3 c, vec2 s, float d) {
		// One room after another, from the attic down.
		float on = room(s, vec4(.7325, .408, .0135, .03), .0);
		on += room(s, vec4(.7215, .4905, .026, .057), .15) + room(s, vec4(.7885, .4905, .026, .057), .4);
		on += room(s, vec4(.7215, .594, .026, .059), .55) + room(s, vec4(.7885, .594, .026, .059), .3);
		on += room(s, vec4(.7265, .707, .04, .05), .7) + room(s, vec4(.862, .49, .014, .052), .2) + room(s, vec4(.862, .6, .014, .052), .6);
		c = mix(c, vec3(1., .74, .38) * (.72 + .5 * dot(c, vec3(.6))), on * .92);
		return screen(c, vec3(1., .62, .26) * .24 * max(lit, answer) * light(s, vec4(.64, .3, .32, .62)));
	}`,
	jobs: /* glsl */ `${still}
	float away(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0., 1.)); }
	vec3 add(vec3 c, vec2 s, float d) {
		// Somebody up there, in nine stars, over the signs.
		vec2 p = (s - vec2(.5, .07)) / vec2(.2, .2 * 1.7769);
		if (lit > 0. && p.x > -.1 && p.y > -.1 && p.x < 1.1 && p.y < 1.1) {
			float line = 1., star = 0.;
			for (int i = 0; i < 9; i++) {
				if (float(i) < lit * 9.) line = min(line, away(p, stars[i], stars[(i + 1) % 9]));
				float r = length(p - stars[i]);
				star += smoothstep(.03, 0., r) * (.8 + .2 * sin(time * 2. + float(i) * 2.)) + .25 * smoothstep(.09, 0., r);
			}
			c += vec3(.9, .92, .8) * lit * (star + .3 * smoothstep(.008, .002, line));
		}
		// Their light is enough to read by.
		float sign = smoothstep(.09, .07, abs(s.x - .745)) * smoothstep(.17, .2, s.y) * smoothstep(.7, .64, s.y) * smoothstep(.04, .2, d);
		return c * (1. + lit * 1.1 * sign * (.8 + .2 * sin(time * .9 + s.y * 30.)));
	}`,
	kompi: /* glsl */ `
	uniform sampler2D props;
	uniform float walks;
	${still}
	${televisions}
	vec3 add(vec3 c, vec2 s, float d) {
		if (lit <= 0.) return c;
		c += c * vec3(.7, 1.7, 1.6) * lit * light(s, vec4(.4, .42, .6, .56)) * (.8 + .2 * haze(vec2(time * 7., 1.)));
		set(c, s, vec4(.525, .556, .076, .122), .1, 0);
		set(c, s, vec4(.797, .538, .084, .136), .5, 2);
		set(c, s, vec4(.646, .485, .099, .155), 1., 1);
		return c;
	}`,
	kruk: /* glsl */ `${still}
	vec3 add(vec3 c, vec2 s, float d) {
		// The ring round the moon.
		float r = length((s - vec2(.835, .148)) * vec2(1.7769, 1.));
		return c + vec3(.62, .66, .6) * .16 * smoothstep(.34, .06, r) * smoothstep(.12, .0, d);
	}`,
	kino: /* glsl */ `
	uniform sampler2D props;
	uniform float walks;
	${still}
	float away(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0., 1.)); }
	vec3 add(vec3 c, vec2 s, float d) {
		if (lit <= 0.) return c;
		float unrest = .95 + .05 * haze(vec2(time * 13., 3.));
		vec2 p = (s - vec2(.6165, .374)) / vec2(.2935, .264);
		float cloth = step(0., p.x) * step(p.x, 1.) * step(0., p.y) * step(p.y, 1.);
		if (cloth <= 0.) return c + c * vec3(1.9, 1.5, 1.) * lit * unrest * light(s, vec4(.4, .34, .72, .8));
		// It is about somebody in nine stars. They are joined one after another, and then again.
		vec3 film = mix(vec3(.93, .8, .6), vec3(.7, .55, .38), length(p - .5));
		vec2 q = (p - vec2(.27, .06)) / vec2(.46, .46 * 1.976);
		float t = mod(time, 14.) * 1.1, dark = 0.;
		for (int i = 0; i < 9; i++) {
			float on = clamp(t - float(i), 0., 1.);
			if (on > 0.) dark = max(dark, smoothstep(.014, .006, away(q, stars[i], mix(stars[i], stars[(i + 1) % 9], on))));
			dark = max(dark, smoothstep(.032, .022, length(q - stars[i])));
		}
		film *= 1. - .8 * dark;
		return mix(c, film * unrest, lit * .96);
	}`,
	festivals: /* glsl */ `
	uniform sampler2D before;
	void bend(inout vec2 s, float d) {
		vec2 p = (s - vec2(.813, .345)) / vec2(.032, .03);
		s.y += smoothstep(1., .6, length(p)) * max(0., s.x - .79) * .22 * sin(time * 5. - s.x * 260.);
	}
	vec3 add(vec3 c, vec2 s, float d) {
		if (lit <= 0.) return c;
		// The tent and its bulbs are as they were in the evening.
		vec3 day = texture(before, fold(s)).rgb;
		float warm = smoothstep(.05, .3, day.r - day.b) * smoothstep(0., .35, light(s, vec4(.42, .3, .62, .62)));
		c = mix(c, day * 1.05, lit * warm);
		return screen(c, vec3(1., .62, .24) * .34 * lit * light(s, vec4(.62, .5, .36, .32)) * flicker(1.5));
	}`,
	contact: /* glsl */ `
	void bend(inout vec2 s, float d) {
		float sea = smoothstep(.615, .68, s.y) * smoothstep(.95, .84, s.y + .16 * max(0., s.x - .45)) * smoothstep(.34, .14, d);
		vec2 f = vec2(haze(s * vec2(9., 22.) + vec2(time * .16, 0.)), haze(s * vec2(11., 26.) - vec2(time * .12, 4.))) - .5;
		s += sea * f * vec2(.022, .013);
	}
	vec3 add(vec3 c, vec2 s, float d) {
		// The more lights are lit, the nearer the morning.
		float low = smoothstep(.16, .0, abs(s.y - .585)) * smoothstep(.1, 1., s.x) * smoothstep(.3, .1, d);
		c = screen(c, vec3(1., .5, .28) * .55 * lit * low);
		// They can all be seen from up here, along the way he came.
		for (int i = 0; i < 8; i++) {
			float k = float(i);
			if (k >= lit * 8. - .01) break;
			vec2 at = vec2(.08 + .058 * k + .012 * sin(k * 2.4), .66 + .035 * sin(k * 1.7 + 1.) + .008 * k);
			float r = length((s - at) * vec2(1.7769, 1.));
			c += vec3(1., .74, .36) * (smoothstep(.0055, .002, r) + .34 * smoothstep(.035, 0., r)) * (.85 + .15 * sin(time * (1.4 + k * .3) + k));
		}
		return c;
	}`
};

const country = (id: string) => /* glsl */ `
uniform sampler2D art, map, tiny;
uniform vec3 sky;
uniform vec2 stars[9];
uniform float ready, since, here, after, lit, calm;
out vec4 ink;
${lens}
${noise}
${fold}
float depthAt(vec2 u) { u = fold(u); return texture(map, vec2(clamp(u.x * .5, .001, .499), u.y)).r; }
float bends(vec2 u) { u = fold(u); return texture(map, vec2(clamp(.5 + u.x * .5, .501, .999), u.y)).r; }
${relief}
${glow}
${lights[id]}
void main() {
	vec2 at = vec2(gl_FragCoord.x, view.y * dpr - gl_FragCoord.y) / dpr;
	float seen = edge(at.x) * after;
	if (seen <= 0.) { ink = vec4(0); return; }
	vec2 u = spot(at);
	vec3 c = texture(tiny, fold(u)).rgb;
	if (ready > 0.) {
		vec3 hit = meet(u, sway, .16);
		vec2 s = hit.xy;
		float d = hit.z;
		float open = smoothstep(.075, .0, d);
		s += open * (vec2(haze(s * vec2(5., 8.) + vec2(time * .02, 0.)), haze(s * vec2(6., 7.) - vec2(time * .016, 7.))) - .5) * vec2(.012, .008);
		// There is less wind at night.
		float w = bends(s);
		float gust = .15 + .7 * smoothstep(.35, .85, haze(vec2(s.x * 3.2 - time * .3, s.y * 2. + time * .04)));
		s.x += w * gust * (.0017 * sin(s.x * 74. + s.y * 31. - time * 1.9) + .0011 * sin(s.x * 171. - s.y * 97. - time * 3.1)) * (.5 + d);
		vec2 still = s;
		bend(s, d);
		vec3 full = texture(art, fold(s)).rgb;
		// Stars, all over the open sky.
		vec2 cell = floor(still * vec2(150., 84.));
		float luck = dice(cell);
		vec2 off = fract(still * vec2(150., 84.)) - .5 - .6 * (vec2(dice(cell + 7.), dice(cell + 19.)) - .5);
		float dark = smoothstep(.22, .12, max(full.r, full.b)) * smoothstep(.12, .04, d) * smoothstep(.66, .5, still.y);
		full += dark * step(.93, luck) * smoothstep(.2, .03, length(off)) * (.3 + .7 * fract(luck * 91.)) * (.7 + .3 * sin(time * (.6 + 2. * fract(luck * 37.)) + luck * 90.));
		c = mix(c, add(full, still, d), ready);
	}
	c = mix(c, sky, clamp(1. - at.y / cap, 0., 1.));
	if (upright > 0.) c = mix(c, sky, clamp(1. - u.y / .2, 0., 1.));
	if (calm > 0.) c = mix(c, sky, .7 * smoothstep(.58, .16, at.x / view.x) * smoothstep(.84, .62, at.y / view.y));
	ink = vec4(c, 1) * seen;
}`;

/** One stop by night. It stands where the day's plate stands, and shares everything but the pictures. */
export function createDark(id: string, place: Scene, day: Uniforms, dayArt: string, nowhere: Texture, tiny: Texture): Plate {
	const u: Uniforms = {
		...day,
		art: { value: nowhere },
		map: { value: nowhere },
		before: { value: nowhere },
		tiny: { value: tiny },
		sky: { value: new Color().setStyle(place.sky, NoColorSpace) },
		ready: { value: 0 },
		after: { value: 0 },
		lit: { value: 0 },
		dusk: { value: 0 },
		stars: { value: figure.flatMap(([x, y]) => [x / 100, y / 100]) }
	};
	const objects: Object3D[] = [new Mesh(new PlaneGeometry(1, 1), paint(u, quad, country(id)))];
	if (id === 'kruk') objects.push(windows({ ...u, dusk: u.lit! }));
	return {
		u,
		objects,
		async load() {
			const name = place.art.split('/').at(-1)!.split('.')[0];
			const files = await Promise.all([picture(place.art), picture(maps[`../nights/${name}-relief.webp`]!), ...(id === 'festivals' ? [picture(dayArt)] : [])]);
			[u.art!.value, u.map!.value] = files;
			if (files[2]) u.before!.value = files[2];
			return files;
		}
	};
}
