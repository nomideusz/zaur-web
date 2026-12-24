// Turns a flat scene into one with depth, for src/lib/trail/film: node scripts/relief.mjs <depth folder>
// The folder holds kruk.png, day.png and night.png, and one for each other stop: depth-anything-v2-small run on kruk.webp,
// rooms/kruk.webp and rooms/night.webp at their own size, white being near.
//   kruk-relief.webp  the hill cut from the sky (above), its depth and what the wind may bend (below)
//   kruk-sky.webp     the sky alone, carried on behind the hill
//   <stop>-relief.webp  the other stops: depth on the left, what the wind may bend on the right
//   loft-relief.webp  the clock loft's depth by day and by night, one above the other
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const [folder] = process.argv.slice(2);
const trail = new URL('../src/lib/trail/', import.meta.url);
const file = (name) => decodeURIComponent(new URL(name, trail).pathname).replace(/^\/([A-Z]:)/, '$1');
const W = 1672;
const H = 941;
const N = W * H;
const grey = async (name) => (await sharp(`${folder}/${name}.png`).resize(W, H).greyscale().raw().toBuffer({ resolveWithObject: true })).data;
const save = (data, w, h, name, options) => sharp(Buffer.from(data.buffer ?? data), { raw: { width: w, height: h, channels: data.length / w / h } }).webp(options).toFile(file(`film/${name}.webp`));
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const art = (await sharp(file('kruk.webp')).removeAlpha().raw().toBuffer());
const depth = await grey('kruk');

// Sky is whatever can be reached from the top through pale colours without coming nearer.
const open = new Uint8Array(N);
const pale = (i) => {
	const r = art[i * 3], g = art[i * 3 + 1], b = art[i * 3 + 2];
	const y = Math.floor(i / W), x = i % W;
	const light = 0.3 * r + 0.59 * g + 0.11 * b;
	// The castle is as white as the cloud behind it, but it stands nearer.
	const castle = x > 1416 && x < 1580 && y > 180 && y < 345;
	return castle ? depth[i] < 21 : light > 158 && r - b < 118 && depth[i] < 60 && y < 838;
};
const queue = [];
for (let x = 0; x < W; x++) { open[x] = 1; queue.push(x); }
while (queue.length) {
	const i = queue.pop();
	const x = i % W;
	for (const j of [x && i - 1, x < W - 1 && i + 1, i >= W && i - W, i + W < N && i + W]) {
		if (j === false || j === 0 || open[j] || !pale(j)) continue;
		open[j] = 1;
		queue.push(j);
	}
}
// Specks of film grain in the sky are sky: only what hangs together with the ground is land.
const land = new Uint8Array(N);
for (let x = 0; x < W; x++) { const i = (H - 1) * W + x; land[i] = 1; queue.push(i); }
while (queue.length) {
	const i = queue.pop();
	const x = i % W;
	for (const j of [x && i - 1, x < W - 1 && i + 1, i >= W && i - W, i + W < N && i + W]) {
		if (j === false || j === 0 || land[j] || open[j]) continue;
		land[j] = 1;
		queue.push(j);
	}
}
const hard = Buffer.from(land.map((v) => v * 255));
const matte = await sharp(hard, { raw: { width: W, height: H, channels: 1 } }).blur(0.9).greyscale().raw().toBuffer();

// Carry the sky on behind the hill: spread its colours inwards, coarse to fine.
let level = [];
{
	// Nor may a stalk or a grain near the edge lend the sky its colour.
	const shut = Buffer.from(open.map((v) => (v ? 0 : 255)));
	const wide = await sharp(shut, { raw: { width: W, height: H, channels: 1 } }).blur(5).greyscale().raw().toBuffer();
	const sky = new Float32Array(N * 4);
	for (let i = 0; i < N; i++) {
		const a = open[i] && wide[i] < 5 ? 1 : 0;
		for (let c = 0; c < 3; c++) sky[i * 4 + c] = art[i * 3 + c] * a;
		sky[i * 4 + 3] = a;
	}
	level.push({ w: W, h: H, d: sky });
}
while (level.at(-1).w > 2 && level.at(-1).h > 2) {
	const { w, h, d } = level.at(-1);
	const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2);
	const e = new Float32Array(w2 * h2 * 4);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) e[((y >> 1) * w2 + (x >> 1)) * 4 + c] += d[(y * w + x) * 4 + c];
	for (let i = 0; i < w2 * h2; i++) { const a = e[i * 4 + 3]; if (a > 1) for (let c = 0; c < 4; c++) e[i * 4 + c] /= a; }
	level.push({ w: w2, h: h2, d: e });
}
for (let l = level.length - 2; l >= 0; l--) {
	const a = level[l], b = level[l + 1];
	for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
		const i = (y * a.w + x) * 4;
		const miss = 1 - Math.min(1, a.d[i + 3]);
		if (!miss) continue;
		const fx = Math.max(0, x / 2 - 0.25), fy = Math.max(0, y / 2 - 0.25);
		const x0 = Math.min(b.w - 1, Math.floor(fx)), y0 = Math.min(b.h - 1, Math.floor(fy));
		const x1 = Math.min(b.w - 1, x0 + 1), y1 = Math.min(b.h - 1, y0 + 1);
		const u = fx - x0, v = fy - y0;
		for (let c = 0; c < 4; c++) {
			const at = (X, Y) => b.d[(Y * b.w + X) * 4 + c];
			a.d[i + c] += miss * ((at(x0, y0) * (1 - u) + at(x1, y0) * u) * (1 - v) + (at(x0, y1) * (1 - u) + at(x1, y1) * u) * v);
		}
	}
}
const behind = new Uint8Array(N * 3);
for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) behind[i * 3 + c] = level[0].d[i * 4 + c] / Math.max(1e-3, level[0].d[i * 4 + 3]);
await sharp(Buffer.from(behind), { raw: { width: W, height: H, channels: 3 } }).resize(1254, 706).webp({ quality: 82 }).toFile(file('film/kruk-sky.webp'));

// The hill in half size. The nearest depth wins at an edge, so the post keeps its outline.
const w = W / 2;
const h = 470;
const half = new Uint8Array(w * h);
const bend = new Uint8Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
	const i = y * 2 * W + x * 2;
	const d = Math.max(depth[i], depth[i + 1], depth[i + W], depth[i + W + 1]) / 255;
	half[y * w + x] = 255 * d ** 0.62;
	const X = x * 2, Y = y * 2;
	// Grass: below the hill, never the road, the stones or the post.
	const road = 0.972 * H - (X / W) * 0.118 * H;
	const r = art[i * 3], g = art[i * 3 + 1], b = art[i * 3 + 2];
	const stone = step(150, 185, (r + g + b) / 3) * step(-58, -10, Y - road) * step(60, 20, Y - road);
	const post = step(944, 966, X) * step(1062, 1040, X) * step(610, 632, Y);
	const grass = step(0.15, 0.42, d) * (1 - post) * (1 - step(-46, -30, Y - road) * step(38, 22, Y - road)) * (1 - stone);
	const tree = 0.16 * step(0.05, 0.1, d) * step(0.42, 0.15, d) * step(150, 110, (r + g + b) / 3) * (1 - post);
	bend[y * w + x] = 255 * Math.min(1, (Math.max(grass * Math.min(1, 0.25 + d), tree) * matte[i]) / 255);
}
const softBend = await sharp(Buffer.from(bend), { raw: { width: w, height: h, channels: 1 } }).blur(3).greyscale().raw().toBuffer();
const sheet = new Uint8Array(W * (H + h));
sheet.set(matte, 0);
for (let y = 0; y < h; y++) {
	sheet.set(half.subarray(y * w, y * w + w), (H + y) * W);
	sheet.set(softBend.subarray(y * w, y * w + w), (H + y) * W + w);
}
await save(sheet, W, H + h, 'kruk-relief', { quality: 84 });

const loft = new Uint8Array(w * h * 2);
for (const [n, name] of ['day', 'night'].entries()) {
	// Close up, a soft step between near and far looks better than a hard one.
	const d = await sharp(`${folder}/${name}.png`).resize(w, h).greyscale().blur(1.1).raw().toBuffer();
	loft.set(d, n * w * h);
}
await save(loft, w, h * 2, 'loft-relief', { quality: 93 });
// The other nine. Their sky stays in the picture, so all they need is depth and wind.
const roads = {
	valley: [0.964, 0.943, 0.905, 0.875, 0.837], studio: [0.943, 0.918, 0.889, 0.857, 0.823], shop: [0.968, 0.946, 0.914, 0.887, 0.862],
	mail: [0.978, 0.952, 0.93, 0.9, 0.859], jobs: [0.955, 0.932, 0.91, 0.885, 0.862], kompi: [0.93, 0.91, 0.884, 0.857, 0.826],
	kino: [0.959, 0.943, 0.916, 0.891, 0.868], festivals: [0.961, 0.927, 0.893, 0.863, 0.836], summit: [0.984, 0.95, 0.914, 0.878, 0.839]
};
for (const [name, road] of Object.entries(roads)) {
	const all = await grey(name);
	const near = await sharp(`${folder}/${name}.png`).resize(w, h).greyscale().blur(0.8).raw().toBuffer();
	const paint = await sharp(file(`${name}.webp`)).resize(w, h).removeAlpha().raw().toBuffer();
	const pair = new Uint8Array(w * 2 * h);
	const wind = new Uint8Array(w * h);
	// How deep the open meadow on the left lies, by its distance from the path. Whatever stands
	// nearer or farther than that at the same distance is no grass.
	const below = (x, y) => { const at = (x / w) * 4, k = Math.min(3, Math.floor(at)); return y / h - (road[k] + (road[k + 1] - road[k]) * (at - k)); };
	const deep = (i) => (near[i] / 255) ** 0.62;
	const ground = Array.from({ length: 400 }, () => []);
	for (let y = 0; y < h; y++) for (let x = 0; x < w * 0.3; x++) ground[Math.floor((below(x, y) + 1) * 300)]?.push(deep(y * w + x));
	const level = ground.map((row) => row.sort((a, b) => a - b)[row.length >> 1] ?? 0);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const i = y * w + x;
		// The nearest wins at an edge, so a pole keeps its outline when it moves against the sky.
		const j = y * 2 * W + x * 2;
		pair[y * w * 2 + x] = 255 * (Math.max(all[j], all[j + 1], all[j + W], all[j + W + 1], all[Math.max(0, j - 1)], all[Math.max(0, j - W)]) / 255) ** 0.62;
		const [r, g, b] = [paint[i * 3], paint[i * 3 + 1], paint[i * 3 + 2]];
		const off = below(x, y);
		const lies = step(0.1, 0.05, Math.abs(deep(i) - level[Math.floor((off + 1) * 300)]));
		const path = 1 - step(0.03, 0.05, Math.abs(off));
		// Meadow green and straw, under the horizon. Red things and stone stand still.
		const meadow = step(0.56, 0.66, y / h) * step(-4, 14, g - b) * step(38, 8, r - g) * step(0.12, 0.3, deep(i)) * lies;
		// Before the path there is nothing but grass and flowers.
		wind[i] = 255 * (1 - path) * Math.max(meadow, step(0.045, 0.06, off));
	}
	const soft = await sharp(Buffer.from(wind), { raw: { width: w, height: h, channels: 1 } }).median(5).blur(4).greyscale().raw().toBuffer();
	for (let y = 0; y < h; y++) pair.set(soft.subarray(y * w, y * w + w), y * w * 2 + w);
	await save(pair, w * 2, h, `${name}-relief`, { quality: 88 });
}
for (const [name, of] of [...Object.keys(roads).map((name) => [`${name}-relief`, `${name}.webp`]), ['kruk-relief', 'kruk.webp'], ['kruk-sky', 'kruk.webp'], ['loft-relief', 'rooms/kruk.webp, rooms/night.webp']]) {
	writeFileSync(file(`film/${name}.webp.json`), `${JSON.stringify({ source: 'scripts/relief.mjs', of, depth: 'onnx-community/depth-anything-v2-small, run locally', createdAt: '2026-12-24' }, null, 2)}\n`);
}
