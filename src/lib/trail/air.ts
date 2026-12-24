// What is in the air between the visitor and the place: petals, seeds, rain, fireflies,
// lanterns, and now and then a hair on the film. Every speck's position is a function of
// the time and of how far the camera has gone, so nothing is kept between two frames.
import lantern from './props/lantern.webp';

type Kind = 'petal' | 'seed' | 'rain' | 'fly' | 'lantern';

/** How much of each there is, by the camera's place on the trail. */
const weather: Record<Kind, [at: number, much: number][]> = {
	petal: [[0, 0.45], [0.6, 1], [1, 0.7], [1.6, 0.25], [2, 0], [4.2, 0], [4.7, 0.6], [5, 0.5], [5.6, 0]],
	seed: [[1.4, 0], [2, 0.3], [2.2, 0], [4.6, 0], [5, 0.6], [6, 1], [6.6, 0.4], [7, 0], [8.7, 0], [9, 0.9]],
	rain: [[1.85, 0], [2.3, 0.75], [2.6, 1], [3, 0.42], [3.35, 0]],
	fly: [[3.2, 0], [3.7, 0.6], [4, 0.9], [4.5, 0], [6.7, 0], [7, 0.5], [7.6, 1], [8, 0.8], [8.4, 0]],
	lantern: [[7.35, 0], [7.8, 0.7], [8, 1], [8.45, 0.5], [8.7, 0]]
};
const most: Record<Kind, number> = { petal: 26, seed: 30, rain: 170, fly: 36, lantern: 10 };
const petals = ['#ff5a36', '#e8412c', '#ff8f86', '#ffb49a'];

function much(kind: Kind, cam: number, night: boolean) {
	// After dark there are fireflies everywhere, and hardly anything else.
	if (night) return { petal: 0, seed: 0.12, rain: 0, fly: cam > 8.5 ? 0.35 : 0.9, lantern: 0 }[kind];
	const line = weather[kind];
	if (cam <= line[0][0]) return line[0][1];
	for (let i = 1; i < line.length; i++) {
		const [at, value] = line[i];
		const [from, before] = line[i - 1];
		if (cam <= at) return before + ((value - before) * (cam - from)) / (at - from);
	}
	return line[line.length - 1][1];
}

/** A number between 0 and 1 that is always the same for the same speck. */
const luck = (n: number, salt: number) => {
	const s = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
	return s - Math.floor(s);
};
const wrap = (n: number, size: number) => ((n % size) + size) % size;

export function createAir(canvas: HTMLCanvasElement) {
	const pen = canvas.getContext('2d')!;
	const paper = new Image();
	let glow: HTMLCanvasElement | undefined;
	let w = 0;
	let h = 0;
	let time = 40;
	let night = false;
	let hair = { until: 0, next: 46, x: 0, y: 0, bend: 0, turn: 0 };

	function light() {
		if (glow) return glow;
		glow = document.createElement('canvas');
		glow.width = glow.height = 48;
		const g = glow.getContext('2d')!;
		const ray = g.createRadialGradient(24, 24, 0, 24, 24, 24);
		ray.addColorStop(0, '#fffbe0');
		ray.addColorStop(0.16, '#ffe58a');
		ray.addColorStop(0.4, 'rgb(255 190 80 / 0.28)');
		ray.addColorStop(1, 'rgb(255 170 60 / 0)');
		g.fillStyle = ray;
		g.fillRect(0, 0, 48, 48);
		return glow;
	}

	// Fade each particle behind the text. This replaces a full-screen alpha mask.
	function visibility(x: number, y: number) {
		const part = w <= h
			? (y / h - 0.38) / 0.14
			: (Math.hypot((x / w - 0.14) / 0.62, (y / h - 0.3) / 0.74) - 0.62) / 0.38;
		return 0.36 + 0.64 * Math.min(1, Math.max(0, part));
	}

	const draw: Record<Kind, (i: number, near: number, far: number, share: number) => void> = {
		petal(i, near, far, share) {
			const size = (4 + 7 * near) * Math.max(0.75, w / 1440);
			const x = wrap(luck(i, 1) * w * 1.2 + time * (26 + 46 * near) - far * (0.6 + near) * w, w * 1.2) - w * 0.1;
			const y = wrap(luck(i, 2) * h * 1.1 + time * (12 + 16 * near), h * 1.1) - h * 0.05 + Math.sin(time * 1.1 + i) * 14;
			pen.save();
			pen.globalAlpha = 0.9 * share * visibility(x, y);
			pen.translate(x, y);
			pen.rotate(time * (0.5 + luck(i, 3)) + i);
			pen.scale(1, 0.35 + 0.5 * Math.abs(Math.sin(time * 1.4 + i * 2)));
			pen.fillStyle = petals[i % petals.length];
			pen.beginPath();
			pen.moveTo(-size, 0);
			pen.quadraticCurveTo(-size * 0.4, -size, size * 0.8, -size * 0.45);
			pen.quadraticCurveTo(size * 1.1, size * 0.5, 0, size * 0.7);
			pen.quadraticCurveTo(-size * 0.8, size * 0.6, -size, 0);
			pen.fill();
			pen.restore();
		},
		seed(i, near, far, share) {
			const x = wrap(luck(i, 4) * w * 1.1 + time * (10 + 20 * near) - far * (0.4 + near) * w, w * 1.1) - w * 0.05;
			const y = wrap(luck(i, 5) * h - time * (3 + 6 * near), h) + Math.sin(time * 0.7 + i * 3) * 18;
			pen.globalAlpha = (0.35 + 0.4 * near) * share * visibility(x, y);
			pen.fillStyle = '#fff3dc';
			pen.beginPath();
			pen.arc(x, y, 1 + 1.7 * near, 0, 7);
			pen.fill();
		},
		rain(i, near, far, share) {
			const long = (16 + 30 * near) * (h / 900);
			const x = wrap(luck(i, 6) * w * 1.2 - time * 120 * (0.6 + near) - far * (0.5 + near) * w, w * 1.2) - w * 0.1;
			const y = wrap(luck(i, 7) * h * 1.2 + time * h * (0.9 + 0.9 * near), h * 1.2) - h * 0.1;
			pen.globalAlpha = (0.1 + 0.24 * near) * share * visibility(x, y);
			pen.strokeStyle = '#dcebea';
			pen.lineWidth = 0.7 + near * 0.8;
			pen.beginPath();
			pen.moveTo(x, y);
			pen.lineTo(x - long * 0.13, y + long);
			pen.stroke();
		},
		fly(i, near, far, share) {
			const x = wrap(luck(i, 8) * w * 1.1 + Math.sin(time * 0.4 + i * 1.7) * 46 - far * (0.5 + near * 0.8) * w, w * 1.1) - w * 0.05;
			const y = h * (0.52 + 0.42 * luck(i, 9)) + Math.sin(time * 0.6 + i * 2.3) * 26;
			const lit = Math.max(0, Math.sin(time * (0.7 + luck(i, 10) * 0.8) + i * 5));
			const size = 14 + 20 * near;
			pen.globalAlpha = lit * share * visibility(x, y);
			pen.drawImage(light(), x - size / 2, y - size / 2, size, size);
		},
		lantern(i, near, far, share) {
			if (!paper.naturalWidth) return;
			const upright = h > w;
			const climb = wrap(luck(i, 11) + time / (44 - 16 * near), 1);
			const high = h * (0.9 * (0.2 + 0.8 * near) * h) / 900 / 6.4;
			const wide = (high * paper.naturalWidth) / paper.naturalHeight;
			const from = upright ? 0.05 : 0.46;
			const x = w * (from + (1 - from) * luck(i, 12)) + Math.sin(time * 0.3 + i) * 22 - (far - 8) * (0.35 + near * 0.5) * w;
			const top = upright ? 0.44 : -0.12;
			const y = h * (0.82 + (top - 0.82) * climb);
			pen.save();
			pen.globalAlpha = Math.min(1, climb * 7, (1 - climb) * 4, (y - high / 2 - 64) / 70) * share * visibility(x, y);
			if (pen.globalAlpha <= 0 || y - high / 2 < 64) return void pen.restore();
			pen.translate(x, y);
			pen.rotate(Math.sin(time * 0.5 + i * 2) * 0.09);
			pen.drawImage(paper, -wide / 2, -high / 2, wide, high);
			pen.restore();
		}
	};

	/** A hair caught in the gate, for a few frames. */
	function dirt() {
		if (time > hair.next) {
			hair = {
				until: time + 0.09 + Math.random() * 0.1,
				next: time + 1.6 + Math.random() * 5,
				x: Math.random() * w,
				y: Math.random() * h,
				bend: 8 + Math.random() * 26,
				turn: Math.random() * 6
			};
		}
		if (time > hair.until) return;
		pen.save();
		pen.globalAlpha = 0.5 * visibility(hair.x, hair.y);
		pen.translate(hair.x, hair.y);
		pen.rotate(hair.turn);
		pen.strokeStyle = '#fff3dc';
		pen.lineWidth = 1.1;
		pen.beginPath();
		pen.moveTo(0, 0);
		pen.quadraticCurveTo(hair.bend, hair.bend * 0.7, hair.bend * 1.7, -hair.bend * 0.3);
		pen.stroke();
		pen.restore();
	}

	return {
		night: (on: boolean) => (night = on),
		size(width: number, height: number) {
			const fine = Math.min(devicePixelRatio || 1, 1.25);
			w = width;
			h = height;
			canvas.width = Math.round(w * fine);
			canvas.height = Math.round(h * fine);
			pen.setTransform(fine, 0, 0, fine, 0, 0);
		},
		/** `passed` is the time the wind has blown since the last frame: none while it is still. */
		draw(cam: number, passed: number) {
			time += passed;
			pen.clearRect(0, 0, w, h);
			for (const kind of Object.keys(draw) as Kind[]) {
				const n = much(kind, cam, night) * most[kind];
				if (n <= 0) continue;
				if (kind === 'lantern' && !paper.src) paper.src = lantern;
				for (let i = 0; i < n; i++) draw[kind](i, luck(i, 0), cam, Math.min(1, n - i));
			}
			pen.globalAlpha = 1;
			if (passed) dirt();
		}
	};
}
