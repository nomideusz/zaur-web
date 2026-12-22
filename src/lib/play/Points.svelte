<script lang="ts">
	// Kompi: every point the crawler found, a dot each and no map under them, so the country
	// draws itself. The pointer measures how far the nearest one is; a circle that touches it
	// shows the emptiness. A place at sea or over the border doesn't count.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { onMount } from 'svelte';
	import { i18n, t } from '#lib/i18n';
	import file from './points.json?url';
	import { inside } from './rules';
	import { solve } from './solved.svelte';
	import { dayOf, tween, whenSeen } from './view';

	const id = 'kompi';
	const intl = intlLocale(i18n.locale);
	const km = new Intl.NumberFormat(intl, { style: 'unit', unit: 'kilometer', minimumFractionDigits: 1, maximumFractionDigits: 1 });
	const num = new Intl.NumberFormat(intl);
	const ENOUGH = 15;

	type Data = { read: string; west: number; north: number; dx: number; dy: number; x: number[]; y: number[]; n: number[]; c: number[]; names: string[]; towns: string[]; edge: { x: number[]; y: number[] }; record: number };
	let canvas: HTMLCanvasElement;
	let over: HTMLCanvasElement;
	let box: HTMLElement;
	let total = $state(0);
	let read = $state('');
	let failed = $state(false);
	let here = $state<{ far: number; town: string; name: string; outside: boolean } | null>(null);
	let best = $state(0);
	/** What the pointer found, said once it has rested. */
	let said = $state('');
	let resting = 0;

	// Kilometres on a flat sheet laid at Poland's middle: within half a percent across it.
	const KM = 111.32;
	const KX = KM * Math.cos((52 * Math.PI) / 180);
	let X = new Float32Array(0);
	let Y = new Float32Array(0);
	let town = new Uint16Array(0);
	let named = new Uint16Array(0);
	let words: Pick<Data, 'names' | 'towns'> = { names: [], towns: [] };
	let order = new Uint32Array(0);
	let edgeX = new Float32Array(0);
	let edgeY = new Float32Array(0);
	/** The emptiest place in the country, measured with the file: the south tip of Bieszczady. */
	let record = Infinity;
	let wide = 1;
	let high = 1;
	// Points by 10 km squares, so the nearest is found among a few.
	const CELL = 10;
	let cells = new Map<number, number[]>();
	const cellOf = (x: number, y: number) => Math.floor(x / CELL) * 1000 + Math.floor(y / CELL);

	let W = 1;
	let H = 1;
	let scale = 1;
	let ox = 0;
	let oy = 0;
	let shown = 0;
	let spot: [number, number] | null = null;

	async function load() {
		const d: Data = await (await fetch(file)).json();
		const n = d.x.length;
		X = new Float32Array(n);
		Y = new Float32Array(n);
		town = Uint16Array.from(d.c);
		named = Uint16Array.from(d.n);
		words = { names: d.names, towns: d.towns };
		let [sx, sy] = [0, 0];
		for (let i = 0; i < n; i++) {
			X[i] = (sx += d.x[i]) * d.dx * KX;
			Y[i] = (sy += d.y[i]) * d.dy * KM;
		}
		let [left, top] = [Infinity, Infinity];
		for (let i = 0; i < n; i++) [left, top] = [Math.min(left, X[i]), Math.min(top, Y[i])];
		wide = high = 0;
		for (let i = 0; i < n; i++) {
			X[i] -= left;
			Y[i] -= top;
			wide = Math.max(wide, X[i]);
			high = Math.max(high, Y[i]);
			const c = cellOf(X[i], Y[i]);
			const list = cells.get(c);
			if (list) list.push(i);
			else cells.set(c, [i]);
		}
		[sx, sy] = [0, 0];
		edgeX = Float32Array.from(d.edge.x, (step) => (sx += step) * d.dx * KX - left);
		edgeY = Float32Array.from(d.edge.y, (step) => (sy += step) * d.dy * KM - top);
		record = d.record;
		// Drawn outwards from the middle, so the country opens like a stain.
		const from = Float32Array.from(X, (x, i) => Math.hypot(x - wide / 2, Y[i] - high / 2));
		order = Uint32Array.from(X, (_, i) => i).sort((a, b) => from[a] - from[b]);
		read = d.read;
		total = n;
	}

	function fit() {
		const r = box.getBoundingClientRect();
		const dpr = Math.min(2, devicePixelRatio || 1);
		W = r.width;
		H = r.height;
		for (const c of [canvas, over]) {
			c.width = Math.round(W * dpr);
			c.height = Math.round(H * dpr);
			c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		const pad = W < 600 ? 14 : 28;
		scale = Math.min((W - 2 * pad) / wide, (H - 2 * pad) / high);
		// Where there is room, the country stands to the right and leaves the reading its corner.
		ox = W < 600 ? (W - wide * scale) / 2 : W - pad - wide * scale;
		oy = (H - high * scale) / 2;
		const n = shown;
		shown = 0;
		draw(n);
		point();
	}
	/** Adds the dots from the last one drawn up to `n`. */
	function draw(n: number) {
		const ctx = canvas.getContext('2d')!;
		const s = Math.max(1, Math.min(2, W / 620));
		ctx.fillStyle = '#0b0a09';
		for (let i = shown; i < n; i++) ctx.fillRect(ox + X[order[i]] * scale - s / 2, oy + Y[order[i]] * scale - s / 2, s, s);
		shown = Math.max(shown, n);
	}

	/** The nearest points to a place, by growing rings of squares until enough are in hand. */
	function nearest(x: number, y: number, want: number) {
		const got: { i: number; d: number }[] = [];
		const [cx, cy] = [Math.floor(x / CELL), Math.floor(y / CELL)];
		for (let ring = 0; ring < 90; ring++) {
			for (let a = -ring; a <= ring; a++) {
				for (let b = -ring; b <= ring; b++) {
					if (Math.max(Math.abs(a), Math.abs(b)) !== ring) continue;
					for (const i of cells.get((cx + a) * 1000 + cy + b) ?? []) got.push({ i, d: Math.hypot(X[i] - x, Y[i] - y) });
				}
			}
			// Everything within ring × CELL is certainly in hand by now.
			if (got.length >= want && got.sort((p, q) => p.d - q.d)[want - 1].d <= ring * CELL) break;
		}
		return got.sort((p, q) => p.d - q.d).slice(0, want);
	}

	function point() {
		const ctx = over.getContext('2d')!;
		ctx.clearRect(0, 0, W, H);
		if (!spot || !total) return;
		const [x, y] = spot;
		const [first] = nearest(x, y, 1);
		const outside = first.d > 1.5 && !inside(x, y, edgeX, edgeY);
		here = { far: first.d, town: words.towns[town[first.i]] ?? '', name: words.names[named[first.i]] ?? '', outside };
		const [px, py, r] = [ox + x * scale, oy + y * scale, first.d * scale];
		ctx.fillStyle = outside ? 'transparent' : '#f8f6f1';
		ctx.strokeStyle = '#0b0a09';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(px, py, Math.max(r - 1, 3), 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(px, py);
		ctx.lineTo(ox + X[first.i] * scale, oy + Y[first.i] * scale);
		ctx.stroke();
		ctx.fillStyle = '#0b0a09';
		ctx.fillRect(ox + X[first.i] * scale - 4, oy + Y[first.i] * scale - 4, 8, 8);
	}

	function visit(x: number, y: number) {
		stopDemo();
		draw(total);
		spot = [Math.min(wide + 40, Math.max(-40, x)), Math.min(high + 40, Math.max(-40, y))];
		point();
		clearTimeout(resting);
		resting = window.setTimeout(() => {
			if (here) said = here.outside ? t(`play.${id}.outside`) : `${km.format(here.far)}. ${t(`play.${id}.nearest`)} ${here.name || t(`play.${id}.point`)}, ${here.town}`;
		}, 500);
		if (!here || here.outside || here.far <= best) return;
		best = here.far;
		if (best >= ENOUGH) solve(id, t(best > record - 2 ? `play.${id}.record` : `play.${id}.won`, { far: km.format(best), record: km.format(record) }));
	}
	const over_ = (e: PointerEvent) => {
		if (!total) return;
		const r = box.getBoundingClientRect();
		visit((e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale);
	};
	function onkeydown(e: KeyboardEvent) {
		const step = e.shiftKey ? 25 : 5;
		const d = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] }[e.key];
		if (!d || !total) return;
		e.preventDefault();
		const [x, y] = spot ?? [wide / 2, high / 2];
		visit(x + d[0], y + d[1]);
	}

	let stopDemo = () => {};
	let loaded = () => {};
	const ready = new Promise<void>((done) => (loaded = done));
	const demo = whenSeen((still) => {
		let gone = false;
		ready.then(() => {
			if (gone) return;
			const end = () => {
				if (spot) return;
				// Somewhere ordinary, to show what the circle means.
				spot = [wide * 0.36, high * 0.42];
				point();
			};
			if (still) {
				draw(total);
				end();
				return;
			}
			stopDemo = tween(1500, (p) => draw(Math.round(total * p)), end);
		});
		return () => {
			gone = true;
			stopDemo();
		};
	});
	function get() {
		failed = false;
		load().then(
			() => {
				fit();
				loaded();
			},
			() => (failed = true)
		);
	}
	onMount(() => {
		// A screen ahead, so the dots are there when the toy is.
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				io.disconnect();
				get();
			},
			{ rootMargin: '150% 0px' }
		);
		io.observe(box);
		const ro = new ResizeObserver(() => total && fit());
		ro.observe(box);
		return () => {
			io.disconnect();
			ro.disconnect();
			clearTimeout(resting);
		};
	});
</script>

<div class="points" {@attach demo}>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div class="map" bind:this={box} role="application" tabindex="0" aria-label={t(`play.${id}.map`)} onpointermove={over_} onpointerdown={over_} {onkeydown}>
		<canvas bind:this={canvas} aria-hidden="true"></canvas>
		<canvas bind:this={over} aria-hidden="true"></canvas>
	</div>
	{#if failed}<p class="failed">{t(`play.${id}.failed`)} <button type="button" class="tap" onclick={get}>{t(`play.${id}.retry`)}</button></p>{/if}
	<p class="sr" role="status">{said}</p>
	<div class="says" aria-hidden="true">
		<p class="far">
			{#if here?.outside}{t(`play.${id}.outside`)}{:else if here}<b>{km.format(here.far)}</b>{/if}
		</p>
		<p>{#if here && !here.outside}{t(`play.${id}.nearest`)} <b>{here.name || t(`play.${id}.point`)}</b>, {here.town}{/if}</p>
		<p class="best">{#if best}{t(`play.${id}.best`, { far: km.format(best) })}{/if}</p>
	</div>
	<p class="source">{total ? t(`play.${id}.source`, { n: num.format(total), date: dayOf(read, intl) }) : ''} <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></p>
</div>

<style>
	.points {
		position: relative;
		display: grid;
	}
	.map {
		position: relative;
		min-height: 24rem;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.map:focus-visible {
		outline-offset: -6px;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.failed {
		position: absolute;
		top: 40%;
		left: 1.4vw;
		font-weight: 700;
	}
	/* What the pointer says, in the corner the country leaves empty. */
	.says {
		position: absolute;
		bottom: 1.2vw;
		left: 1.4vw;
		width: 15rem;
		line-height: 1.2;
		pointer-events: none;
		font-variant-numeric: tabular-nums;
	}
	.far {
		min-height: 1em;
		font-weight: 800;
		font-size: max(2rem, 3.8vw);
		line-height: 0.95;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.far + p {
		margin-block: 0.4rem 0.2rem;
	}
	.best {
		font-weight: 700;
	}
	/* Over the sea: the loneliest places are in the other corners. */
	.source {
		position: absolute;
		top: 0.7rem;
		left: 1.4vw;
		max-width: 15rem;
		font-size: 0.8125rem;
		line-height: 1.35;
	}
	@media (max-width: 900px) {
		.points {
			grid-template-rows: auto auto auto;
		}
		.map {
			height: 92vw;
			min-height: 0;
		}
		.says {
			position: static;
			order: -1;
			width: auto;
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			gap: 0 1rem;
			align-items: center;
			min-height: 4.5rem;
			padding: 0.6rem var(--gutter);
			border-bottom: var(--rule) solid var(--ink);
			font-size: 0.875rem;
		}
		.far {
			grid-row: 1 / span 2;
		}
		.far + p {
			min-height: 2.4em;
			margin: 0;
		}
		.source {
			position: static;
			max-width: none;
			padding: 0 var(--gutter) 0.6rem;
		}
		.failed {
			left: var(--gutter);
		}
	}
</style>
