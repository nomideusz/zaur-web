// The nine stops besides the raven's hill. Each is its painted picture with a depth map, the
// wind in its grass and a slow sky, and one thing of its own that goes on there.
import type { Scene } from '../scenes';
import { fold, lens, noise, relief } from './gl';

type Kind = NonNullable<Scene['has']> | 'stage';

export const glow = /* glsl */ `
/** A soft light, by its box in the picture: x, y, width, height. 1 in the middle, 0 at the rim. */
float light(vec2 s, vec4 box) { return max(0., 1. - length((s - box.xy) / box.zw * 2. - 1.)); }
/** A flame's or a lamp's unrest, between .6 and 1. */
float flicker(float pace) { return .82 + .11 * sin(time * pace) + .07 * sin(time * pace * 2.7 + 1.3) + .05 * (haze(vec2(time * pace * 1.9, pace)) - .5); }
vec3 screen(vec3 a, vec3 b) { return a + b - a * b; }
/** A box with round corners: 1 inside. Its size is in points of the 1672x941 picture. */
float pane(vec2 p, vec2 size, float r) {
	vec2 q = abs((p - .5) * size) - size * .5 + r;
	return smoothstep(.8, -.8, length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r);
}`;

/** Needs `props` and `walks`. */
export const televisions = /* glsl */ `
	/** One television: how it comes on, what is on it, and the glass in front. */
	void set(inout vec3 c, vec2 s, vec4 box, float delay, int show) {
		vec2 p = (s - box.xy) / box.zw;
		vec2 size = box.zw * vec2(1672., 941.);
		float t = since - delay;
		float open = clamp(1. - pow(1. - clamp(t / .5, 0., 1.), 4.), 0., 1.);
		if (t <= 0. || here <= 0.) return;
		vec2 q = vec2(p.x, .5 + (p.y - .5) / max(open, .02));
		// The tube bulges.
		vec2 o = q - .5;
		vec2 v = .5 + o * (1. + .16 * dot(o, o));
		vec3 on;
		if (show == 0) {
			vec2 grain = floor(v * size * .62);
			float tick = floor(time * 14.);
			float n = fract(sin(dot(grain + mod(tick, 61.) * vec2(3.1, 7.7), vec2(12.9898, 78.233))) * 43758.5453);
			float roll = smoothstep(.12, 0., abs(fract(v.y * .8 - time * .23) - .5));
			on = mix(vec3(.1, .19, .185), vec3(.92, .95, .88), n * n * .85 + roll * .12);
		} else if (show == 1) {
			// The valley he came from, and himself in it.
			on = texture(props, vec2(v.x * .5, v.y * .5)).rgb;
			vec2 z = (v - vec2(.34, .594)) / vec2(.27, .27 * size.x / size.y * .9);
			if (z.x > 0. && z.x < 1. && z.y > 0. && z.y < 1.) {
				vec4 him = texture(props, vec2((z.x + mod(walks, 4.)) * .125, .5 + z.y * .1125));
				on = mix(on, him.rgb / max(him.a, .01), step(.5, him.a));
			}
			on *= .94 + .06 * sin(v.y * 9. - time * 5.);
		} else {
			float bar = floor(v.x * 6. + .006 * sin(v.y * 40. + time * 3.));
			on = bar < 1. ? vec3(.97, .91, .78) : bar < 2. ? vec3(.91, .725, .286) : bar < 3. ? vec3(.31, .6, .58) : bar < 4. ? vec3(.525, .65, .34) : bar < 5. ? vec3(.91, .54, .525) : vec3(.85, .25, .165);
			on *= .95 + .05 * sin(time * 47.);
		}
		on *= 1. + 2. * (1. - open);
		on *= .87 + .13 * sin(v.y * size.y * 2.1);
		float rim = 1. - smoothstep(.62, 1.02, max(abs(o.x), abs(o.y)) * 2. * (1. + .25 * dot(o, o)));
		on *= .42 + .58 * rim;
		on += .22 * max(0., 1. - length((p - vec2(.34, .12)) / vec2(.6, .4)));
		c = mix(c, on, .94 * here * pane(q, size, size.x * .135));
	}`;

// `bend(s)` moves what is alive before the picture is read; `add(c, s)` lays light over it.
const nothing = 'void bend(inout vec2 s, float d) {} vec3 add(vec3 c, vec2 s, float d) { return c; }';
const things: Record<Kind, string> = {
	flag: nothing,
	mast: /* glsl */ `
	// The sea of clouds under the summit flows by.
	void bend(inout vec2 s, float d) {
		float sea = smoothstep(.615, .68, s.y) * smoothstep(.95, .84, s.y + .16 * max(0., s.x - .45)) * smoothstep(.34, .14, d);
		vec2 f = vec2(haze(s * vec2(9., 22.) + vec2(time * .16, 0.)), haze(s * vec2(11., 26.) - vec2(time * .12, 4.))) - .5;
		s += sea * f * vec2(.022, .013);
	}
	vec3 add(vec3 c, vec2 s, float d) { return c; }`,
	stage: /* glsl */ `
	// The sail over the stage fills and falls. It is tied at its corners, so the middle moves most.
	void bend(inout vec2 s, float d) {
		vec2 p = (s - vec2(.7, .455)) / vec2(.175, .135);
		float sail = exp(-pow(dot(p, p), 2.) * 1.2);
		float w = time * 1.25 - s.x * 21.;
		s.y += sail * (.011 * sin(w) + .005 * sin(w * 2.3 + s.y * 17.));
		s.x += sail * .0035 * cos(w * 1.1);
	}
	vec3 add(vec3 c, vec2 s, float d) {
		vec2 p = (s - vec2(.7, .455)) / vec2(.175, .135);
		float white = smoothstep(.16, .04, max(c.r, c.b) - min(c.r, c.b)) * smoothstep(.5, .7, c.g);
		return c * (1. + white * exp(-pow(dot(p, p), 2.)) * .09 * sin(time * 1.25 - s.x * 21. + 1.2));
	}`,
	lamp: /* glsl */ `
	uniform float knocked;
	void bend(inout vec2 s, float d) {}
	vec3 add(vec3 c, vec2 s, float d) {
		// The storm's own dusk, and the lamp that takes a few tries to catch.
		float t = since - .7;
		float on = t < 0. ? 0. : t < .19 ? 0. : t < .34 ? .8 : t < .6 ? 0. : t < .84 ? .8 : t < 1.33 ? 0. : 1.;
		on *= here * (.96 + .04 * sin(time * 31.) * step(.93, haze(vec2(time * 2.3, 5.))));
		c = mix(c, vec3(0., .09, .125), .275 * here);
		float cone = light(s, vec4(.69, .22, .28, .58));
		c = mix(c, mix(vec3(1., .68, .38), vec3(1., .89, .61), smoothstep(.3, 1., cone)), on * (cone < .54 ? cone / .54 * .32 : mix(.32, .82, (cone - .54) / .46)));
		c = mix(c, vec3(1., .97, .84), on * smoothstep(0., .5, light(s, vec4(.813, .452, .034, .026))));
		c = mix(c, vec3(1., .745, .376), on * .7 * light(s, vec4(.61, .5, .11, .2)));
		return mix(c, vec3(1., .93, .74), knocked * smoothstep(0., .8, light(s, vec4(.61, .5, .11, .2))));
	}`,
	letterbox: /* glsl */ `
	uniform float answer;
	float room(vec2 s, vec4 box) {
		vec2 p = (s - box.xy) / box.zw;
		vec2 q = smoothstep(vec2(0.), vec2(.1), p) * smoothstep(vec2(1.), vec2(.9), p);
		return q.x * q.y;
	}
	/** A window goes out, and comes on again brighter than it was. */
	float blink(vec2 s, vec4 box, float own) {
		float t = (answer - own) / .12;
		return room(s, box) * (smoothstep(.0, .25, t) * smoothstep(.6, .4, t) * -.72 + smoothstep(.5, .7, t) * smoothstep(3.4, .8, t) * .75);
	}
	void bend(inout vec2 s, float d) {
		// Rain on the road still trembles.
		float wet = smoothstep(.055, .01, abs(s.y - (.978 - .115 * s.x)));
		s.x += wet * .0016 * sin(s.y * 700. + time * 2.6) * sin(s.x * 90. - time);
	}
	vec3 add(vec3 c, vec2 s, float d) {
		c = screen(c, vec3(1., .69, .32) * .34 * light(s, vec4(.73, .47, .15, .28)) * flicker(1.6));
		// Somebody is up late: each window has its own lamp.
		float warm = smoothstep(.3, .55, c.r - c.b) * step(.65, s.x) * step(.42, s.y) * step(s.y, .82);
		if (answer > 0.) {
			// Whoever stood at the window has gone: there is only the lamp behind it, as next door.
			c = mix(c, texture(art, fold(s - vec2(.0655, 0.))).rgb, smoothstep(.05, .06, answer) * room(s, vec4(.7915, .492, .024, .058)));
			float wave = blink(s, vec4(.792, .494, .0245, .056), .02) + blink(s, vec4(.7255, .494, .0255, .056), .16) + blink(s, vec4(.7255, .6, .0255, .056), .28);
			wave += blink(s, vec4(.792, .6, .0245, .056), .36) + blink(s, vec4(.7265, .707, .0425, .06), .46) + blink(s, vec4(.867, .6, .0135, .057), .56) + blink(s, vec4(.865, .493, .0145, .055), .64) + blink(s, vec4(.8635, .399, .013, .05), .72);
			c *= 1. + wave * vec3(1., .84, .5);
			// And two that were always dark come on last.
			float late = room(s, vec4(.7325, .421, .0135, .03)) * smoothstep(.8, .86, answer) + room(s, vec4(.8685, .708, .0115, .044)) * smoothstep(.9, .96, answer);
			c = mix(c, vec3(1., .54, .2) * (.7 + .9 * dot(c, vec3(.5))), late * .9);
		}
		return c * (1. + warm * .2 * (haze(vec2(floor(s.x * 16.) * 7. + time * .9, floor(s.y * 9.) * 5.)) - .4));
	}`,
	board: /* glsl */ `
	void bend(inout vec2 s, float d) {
		// Every sign hangs a little loose on its own nail.
		float row = floor((s.y - .19) / .0268);
		float on = step(0., row) * step(row, 16.) * smoothstep(.6, .68, abs(s.x - .744) * 14. + .55) * smoothstep(.068, .05, abs(s.x - .744));
		s.y += on * (s.x - .744) * .05 * sin(time * (.7 + .5 * dice(vec2(row, 3.))) + row * 2.4) * smoothstep(.35, .8, haze(vec2(time * .3, row * .2)));
	}
	vec3 add(vec3 c, vec2 s, float d) {
		// One board of eighteen catches the light.
		vec2 p = (s - vec2(.734, .186)) / vec2(.068, .035);
		float board = smoothstep(0., .04, p.x) * smoothstep(1., .93, p.x) * smoothstep(.08, .16, p.y) * smoothstep(.95, .86, p.y);
		float run = mod(time, 5.) / 2.25;
		float shine = smoothstep(.22, 0., abs(p.x + p.y * .15 - run * 1.7 + .35));
		vec3 lit = 1. - (1. - c) * (1. - vec3(1., .89, .59) * c);
		return mix(c, lit, board * here * min(1., .55 + shine) * smoothstep(.6, 1.6, since));
	}`,
	sets: /* glsl */ `
	uniform sampler2D props;
	uniform float walks;
	void bend(inout vec2 s, float d) {
		// The butterfly on the middle set opens and closes its wings.
		vec2 p = (s - vec2(.7452, .457)) / vec2(.019, .03);
		float near = smoothstep(1., .5, length(p));
		float beat = pow(.5 + .5 * sin(time * 5.2), 2.) * smoothstep(.45, .6, haze(vec2(time * .6, 2.)));
		s.x += near * (s.x - .7452) * beat * 1.3;
	}
	${televisions}
	vec3 add(vec3 c, vec2 s, float d) {
		// What is on them falls on the grass.
		float shine = here * smoothstep(1.7, 2.4, since) * .2;
		c = screen(c, vec3(.5, .8, .78) * shine * light(s, vec4(.44, .5, .52, .5)) * (.8 + .2 * haze(vec2(time * 7., 1.))));
		set(c, s, vec4(.525, .556, .076, .122), .5, 0);
		set(c, s, vec4(.797, .538, .084, .136), 1., 2);
		set(c, s, vec4(.646, .485, .099, .155), 1.7, 1);
		return c;
	}`,
	film: /* glsl */ `
	uniform sampler2D props;
	uniform float walks;
	void bend(inout vec2 s, float d) {}
	float line(float x, float w) { return smoothstep(w, w * .4, abs(x)); }
	vec3 add(vec3 c, vec2 s, float d) {
		// The film is only shadow: it takes light from the cloth and never from the head before it.
		vec2 p = (s - vec2(.62, .374)) / vec2(.28, .257);
		float cloth = step(0., p.x) * step(p.x, 1.) * step(0., p.y) * step(p.y, 1.);
		float beam = here * smoothstep(0., .5, since);
		float unrest = .97 + .03 * haze(vec2(time * 13., 3.));
		// The light of it on the chairs and the grass.
		c *= 1. + beam * .22 * light(s, vec4(.4, .3, .72, .9)) * (unrest - .3) * (1. - cloth);
		if (cloth <= 0.) return c;
		float dark = 0.;
		float t = since - .8;
		if (t > 0. && t < 3.6) {
			vec2 q = (p - .5) * vec2(468. / 242., 1.);
			float r = length(q);
			float turn = fract(atan(q.x, -q.y) / 6.2832 + 1.);
			dark = max(max(line(q.x, .006), line(q.y, .006)), max(line(r - .37, .009), line(r - .42, .009)));
			dark = max(dark, .42 * step(turn, fract(t / 1.2)));
			vec2 g = q / .56 + .5;
			if (g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1.) dark = max(dark, texture(props, vec2((g.x + floor(t / 1.2)) / 6. + .5, g.y / 6.)).a);
		} else if (since > 4.5) {
			float x = mix(-.26, 1.04, fract((since - 4.5) / 15.));
			vec2 z = (p - vec2(x, .572)) / vec2(.24, .418);
			if (z.x > 0. && z.x < 1. && z.y > 0. && z.y < 1.) dark = step(.5, texture(props, vec2((z.x + mod(walks, 4.)) * .125, .5 + z.y * .1125)).a);
		}
		// Scratches and dust, as on any film that has been round.
		float reel = floor(time * 12.);
		dark = max(dark, .22 * smoothstep(.0016, .0004, abs(p.x - dice(vec2(floor(reel / 5.), 2.)) - .002 * sin(reel))) * step(.55, dice(vec2(floor(reel / 5.), 7.))));
		dark = max(dark, .5 * step(.9994, dice(floor(p * vec2(150., 80.)) + reel)));
		return c * mix(vec3(1.), vec3(.173, .102, .11), dark * beam) * mix(1., unrest, beam);
	}`,
	camp: /* glsl */ `
	void bend(inout vec2 s, float d) {
		// The pennant on the tent, and smoke over the fire.
		vec2 p = (s - vec2(.813, .345)) / vec2(.032, .03);
		s.y += smoothstep(1., .6, length(p)) * max(0., s.x - .79) * .22 * sin(time * 5. - s.x * 260.);
		vec2 f = (s - vec2(.573, .66)) / vec2(.02, .09);
		s.x += exp(-dot(f, f)) * .003 * sin(s.y * 120. + time * 4.);
	}
	vec3 add(vec3 c, vec2 s, float d) {
		c = screen(c, vec3(1., .62, .24) * .5 * light(s, vec4(.62, .52, .36, .3)) * flicker(1.5));
		c = screen(c, vec3(1., .59, .235) * .6 * light(s, vec4(.51, .6, .12, .2)) * flicker(5.3));
		// Bulbs on their wires.
		float bulb = smoothstep(.8, .95, c.r) * smoothstep(.62, .82, c.g) * step(.47, s.x) * step(.44, s.y) * step(s.y, .6) * smoothstep(.08, .14, d);
		c *= 1. + bulb * .3 * sin(time * 1.7 + haze(s * vec2(70., 30.)) * 25.);
		// Stars, where the picture has them.
		float star = smoothstep(.3, .5, c.g) * smoothstep(.03, 0., d) * step(s.y, .5) * step(s.x, .5);
		c *= 1. + star * .6 * sin(time * 2.2 + haze(s * 60.) * 40.);
		// Sparks go up from the fire.
		for (float i = 0.; i < 9.; i++) {
			float own = dice(vec2(i, 4.));
			float t = fract(time * (.16 + .1 * own) + own * 7.);
			vec2 at = vec2(.573 + .012 * sin(t * 9. + i) + .03 * (own - .4) * t, .69 - .27 * t);
			c += vec3(1., .5, .16) * smoothstep(.0022, .0004, length((s - at) * vec2(1., .5628))) * (1. - t) * 1.3;
		}
		return c;
	}`,
	raven: nothing
};

/** What a plate shows. `s` is the point of the picture that is seen once the depth is reckoned with. */
export const country = (kind: Kind) => /* glsl */ `
uniform sampler2D art, map, tiny;
uniform vec3 sky;
uniform float ready, since, here, calm;
out vec4 ink;
${lens}
${noise}
${fold}
float depthAt(vec2 u) { u = fold(u); return texture(map, vec2(clamp(u.x * .5, .001, .499), u.y)).r; }
float bends(vec2 u) { u = fold(u); return texture(map, vec2(clamp(.5 + u.x * .5, .501, .999), u.y)).r; }
${relief}
${glow}
${things[kind]}
void main() {
	vec2 at = vec2(gl_FragCoord.x, view.y * dpr - gl_FragCoord.y) / dpr;
	float seen = edge(at.x);
	if (seen <= 0.) { ink = vec4(0); return; }
	vec2 u = spot(at);
	vec3 c = texture(tiny, fold(u)).rgb;
	if (ready > 0.) {
		vec3 hit = meet(u, sway, .16);
		vec2 s = hit.xy;
		float d = hit.z;
		// Clouds take their time.
		float open = smoothstep(.075, .0, d)${kind === 'letterbox' ? ' * smoothstep(.66, .6, s.x)' : ''};
		s += open * (vec2(haze(s * vec2(5., 8.) + vec2(time * .03, 0.)), haze(s * vec2(6., 7.) - vec2(time * .024, 7.))) - .5) * vec2(.013, .009);
		float w = bends(s);
		float gust = .25 + .95 * smoothstep(.3, .8, haze(vec2(s.x * 3.2 - time * .42, s.y * 2. + time * .05)));
		s.x += w * gust * (.0017 * sin(s.x * 74. + s.y * 31. - time * 2.3) + .0011 * sin(s.x * 171. - s.y * 97. - time * 3.9)) * (.5 + d);
		s.y += w * gust * .0008 * sin(s.x * 93. - time * 2.9);
		vec2 still = s;
		bend(s, d);
		vec3 full = texture(art, fold(s)).rgb;
		full *= 1. + w * d * .17 * (gust - .6);
		c = mix(c, add(full, still, d), ready);
	}
	c = mix(c, sky, clamp(1. - at.y / cap, 0., 1.));
	if (upright > 0.) c = mix(c, sky, clamp(1. - u.y / .2, 0., 1.));
	// In a short window the last words reach down to the bright mist.
	if (calm > 0.) c = mix(c, sky, .88 * smoothstep(.58, .16, at.x / view.x) * smoothstep(.84, .62, at.y / view.y));
	ink = vec4(c, 1) * seen;
}`;
export type { Kind };
