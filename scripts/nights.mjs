// The same ten stops by night, for src/lib/trail/film/night.ts: node scripts/nights.mjs <depth folder>
// The folder holds n-<stop>.png for each: depth-anything-v2-small run on nights/<stop>.webp, white being near.
// Depth on the left, and on the right what the wind may bend: the same grass as by day.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const [folder] = process.argv.slice(2);
const trail = new URL('../src/lib/trail/', import.meta.url);
const file = (name) => decodeURIComponent(new URL(name, trail).pathname).replace(/^\/([A-Z]:)/, '$1');
const w = 836;
const h = 470;
for (const stop of ['valley', 'studio', 'shop', 'mail', 'jobs', 'kompi', 'kruk', 'kino', 'festivals', 'summit']) {
	const from = await sharp(`${folder}/n-${stop}.png`).resize(w, h).greyscale().raw().toBuffer();
	const day = sharp(file(`film/${stop}-relief.webp`));
	// The raven's hill keeps its outline above, and the rest below that.
	const wind = await day.extract({ left: w, top: stop === 'kruk' ? 941 : 0, width: w, height: h }).greyscale().raw().toBuffer();
	const pair = new Uint8Array(w * 2 * h);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		let near = 0;
		for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near = Math.max(near, from[Math.min(h - 1, Math.max(0, y + b)) * w + Math.min(w - 1, Math.max(0, x + a))]);
		pair[y * w * 2 + x] = 255 * (near / 255) ** 0.62;
		pair[y * w * 2 + w + x] = wind[y * w + x];
	}
	await sharp(Buffer.from(pair), { raw: { width: w * 2, height: h, channels: 1 } }).webp({ quality: 86 }).toFile(file(`nights/${stop}-relief.webp`));
	writeFileSync(file(`nights/${stop}-relief.webp.json`), `${JSON.stringify({ source: 'scripts/nights.mjs', of: `nights/${stop}.webp`, depth: 'onnx-community/depth-anything-v2-small, run locally', createdAt: new Date().toISOString().slice(0, 10) }, null, 2)}\n`);
}

// The cloud after dark: the same one, in the colour the night has.
{
	const { data, info } = await sharp(file('props/cloud.webp')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	for (let i = 0; i < data.length; i += 4) {
		const light = data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07;
		data[i] = light * 0.31;
		data[i + 1] = light * 0.4;
		data[i + 2] = light * 0.46;
	}
	await sharp(data, { raw: info }).webp({ quality: 72, alphaQuality: 80, effort: 6 }).toFile(file('props/cloud-night.webp'));
	const origin = JSON.parse(readFileSync(file('props/cloud.webp.json'), 'utf8'));
	writeFileSync(file('props/cloud-night.webp.json'), JSON.stringify({ ...origin, edited: `${origin.edited} Darkened for the night by scripts/nights.mjs.` }, null, '\t') + '\n');
}
