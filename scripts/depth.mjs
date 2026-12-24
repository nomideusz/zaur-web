// The depth of the deeper rooms, for src/lib/trail/film/chamber.ts: node scripts/depth.mjs <depth folder> <room>...
// The folder holds <room>.png for each: depth-anything-v2-small run on rooms/<room>.webp, white being near.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const [folder, ...rooms] = process.argv.slice(2);
const film = new URL('../src/lib/trail/film/', import.meta.url);
const file = (name) => decodeURIComponent(new URL(name, film).pathname).replace(/^\/([A-Z]:)/, '$1');
const w = 836;
const h = 470;
for (const room of rooms) {
	const from = await sharp(`${folder}/${room}.png`).resize(w, h).greyscale().raw().toBuffer();
	const to = new Uint8Array(w * h);
	// The nearest wins at an edge, so a thing keeps its outline when somebody leans.
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		let near = 0;
		for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) near = Math.max(near, from[Math.min(h - 1, Math.max(0, y + b)) * w + Math.min(w - 1, Math.max(0, x + a))]);
		to[y * w + x] = 255 * (near / 255) ** 0.62;
	}
	await sharp(Buffer.from(to), { raw: { width: w, height: h, channels: 1 } }).webp({ quality: 88 }).toFile(file(`${room}-depth.webp`));
	writeFileSync(file(`${room}-depth.webp.json`), `${JSON.stringify({ source: 'scripts/depth.mjs', of: `rooms/${room}.webp`, depth: 'onnx-community/depth-anything-v2-small, run locally', createdAt: new Date().toISOString().slice(0, 10) }, null, 2)}\n`);
}
