<script lang="ts">
	// Szkoły Jogi: ink over a timetable, and the directory beside it as the scraper would
	// fill it in. A class it can't read goes, a teacher it can't read stays blank, and once
	// under 40% is left it takes the page for broken and keeps what it had.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { onMount } from 'svelte';
	import { i18n, t } from '#lib/i18n';
	import { keepsOld } from './rules';
	import { again, solve } from './solved.svelte';
	import { tween, whenSeen } from './view';

	const id = 'szkolyjogi';
	const weekday = new Intl.DateTimeFormat(intlLocale(i18n.locale), { weekday: 'short', timeZone: 'UTC' });
	// 5 January 2026 was a Monday.
	const plan = (
		[
			[0, '07:00', 'Ashtanga', 'Marta'],
			[0, '17:30', 'Hatha', 'Ola'],
			[0, '19:00', 'Vinyasa', 'Kuba'],
			[1, '09:00', 'Iyengar', 'Hanna'],
			[1, '18:00', 'Yin', 'Ola'],
			[2, '07:00', 'Ashtanga', 'Marta'],
			[2, '17:30', 'Vinyasa', 'Leon'],
			[2, '19:15', 'Nidra', 'Hanna'],
			[3, '18:00', 'Hatha', 'Kuba'],
			[4, '16:30', 'Yin', 'Leon'],
			[4, '18:00', 'Vinyasa', 'Marta'],
			[5, '10:00', 'Kundalini', 'Ola']
		] as const
	).map(([d, time, style, who]) => ({ day: weekday.format(Date.UTC(2026, 0, 5 + d)), time, style, who }));

	let sheet: HTMLElement;
	let canvas: HTMLCanvasElement;
	let lost = $state(plan.map(() => ({ style: false, who: false })));
	let touched = $state(false);

	const read = $derived(lost.filter((l) => !l.style).length);
	const kept = $derived(keepsOld(plan.length, read));

	// Ink as strokes in fractions of the sheet, so a resized sheet is drawn again as it was.
	type Stroke = { x1: number; y1: number; x2: number; y2: number; r: number };
	let strokes: Stroke[] = [];
	/** What there is to read: a class or its teacher, as points to be covered. */
	type Mark = { row: number; part: 'style' | 'who'; points: [number, number][]; hit: boolean[] };
	let marks: Mark[] = [];
	let W = 1;
	let H = 1;

	function measure() {
		const box = sheet.getBoundingClientRect();
		const dpr = Math.min(2, devicePixelRatio || 1);
		W = box.width;
		H = box.height;
		canvas.width = Math.round(W * dpr);
		canvas.height = Math.round(H * dpr);
		canvas.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
		marks = [...sheet.querySelectorAll<HTMLElement>('[data-part]')].map((el) => {
			const r = el.getBoundingClientRect();
			const points: [number, number][] = [];
			for (let i = 0; i < 7; i++) for (const v of [0.35, 0.65]) points.push([r.left - box.left + (r.width * (i + 0.5)) / 7, r.top - box.top + r.height * v]);
			return { row: +el.dataset.row!, part: el.dataset.part as Mark['part'], points, hit: points.map(() => false) };
		});
		for (const s of strokes) lay(s);
		settle();
	}

	function lay(s: Stroke) {
		const ctx = canvas.getContext('2d')!;
		const [x1, y1, x2, y2, r] = [s.x1 * W, s.y1 * H, s.x2 * W, s.y2 * H, s.r * Math.min(W, H)];
		ctx.strokeStyle = ctx.fillStyle = '#0b0a09';
		ctx.lineCap = 'round';
		ctx.lineWidth = r * 2;
		ctx.beginPath();
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2 + 0.01, y2);
		ctx.stroke();
		const [dx, dy] = [x2 - x1, y2 - y1];
		const len = dx * dx + dy * dy;
		for (const m of marks) {
			m.points.forEach(([px, py], i) => {
				if (m.hit[i]) return;
				const u = len ? Math.min(1, Math.max(0, ((px - x1) * dx + (py - y1) * dy) / len)) : 0;
				if (Math.hypot(px - x1 - u * dx, py - y1 - u * dy) <= r) m.hit[i] = true;
			});
		}
	}

	/** What a reader could still make out. */
	function settle() {
		for (const m of marks) lost[m.row][m.part] = m.hit.filter(Boolean).length > m.points.length / 2;
	}

	const brush = () => (W < 500 ? 0.055 : 0.05);
	function stroke(x1: number, y1: number, x2: number, y2: number, r = brush()) {
		const s = { x1, y1, x2, y2, r };
		strokes.push(s);
		lay(s);
		settle();
	}
	/** Only a visitor's own ink finishes the toy. */
	function judge() {
		if (kept) solve(id, t(`play.${id}.won`, { n: read, total: plan.length }));
	}

	let last: [number, number] | null = null;
	const at = (e: PointerEvent): [number, number] => {
		const box = canvas.getBoundingClientRect();
		return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
	};
	function down(e: PointerEvent) {
		if (e.button) return;
		stopDemo();
		touched = true;
		canvas.setPointerCapture(e.pointerId);
		last = at(e);
		stroke(...last, ...last);
		judge();
	}
	function move(e: PointerEvent) {
		if (!last) return;
		for (const step of e.getCoalescedEvents?.() ?? [e]) {
			const next = at(step);
			stroke(...last, ...next);
			last = next;
		}
		judge();
	}

	/** A blot on the next class that can still be read: the toy without a pointer. */
	function spill() {
		stopDemo();
		touched = true;
		const row = lost.findIndex((l) => !l.style);
		if (row < 0) return;
		for (const m of marks.filter((m) => m.row === row)) {
			const [a, b] = [m.points[0], m.points.at(-1)!];
			stroke(a[0] / W, a[1] / H, b[0] / W, b[1] / H, brush() * 1.15);
		}
		judge();
	}
	function clean() {
		stopDemo();
		strokes = [];
		canvas.getContext('2d')!.clearRect(0, 0, W, H);
		for (const m of marks) m.hit.fill(false);
		settle();
		again(id);
	}

	let stopDemo = () => {};
	const demo = whenSeen((still) => {
		// One smear across the first two classes, a little unsteady, like a sleeve.
		const [from, to, y] = [0.03, 0.55, (marks[0]?.points[0][1] ?? 20) / H];
		if (still) return stroke(from, y, to, y);
		let x = from;
		const stop = tween(900, (p) => {
			const next = from + (to - from) * p;
			stroke(x, y + Math.sin(x * 30) * 0.006, next, y + Math.sin(next * 30) * 0.006);
			x = next;
		});
		stopDemo = stop;
		return stop;
	});

	onMount(() => {
		const ro = new ResizeObserver(measure);
		ro.observe(sheet);
		document.fonts?.ready.then(measure);
		return () => ro.disconnect();
	});
</script>

<div class="ruin" {@attach demo}>
	<div class="paper">
		<p class="head"><b>{t(`play.${id}.sheet`)}</b></p>
		<div class="sheet" bind:this={sheet}>
			<ul>
				{#each plan as c, i (i)}
					<li>
						<span class="when">{c.day} {c.time}</span>
						<b data-part="style" data-row={i}>{c.style}</b>
						<span data-part="who" data-row={i}>{c.who}</span>
					</li>
				{/each}
			</ul>
			<canvas bind:this={canvas} aria-hidden="true" onpointerdown={down} onpointermove={move} onpointerup={() => (last = null)} onpointercancel={() => (last = null)}></canvas>
		</div>
		<p class="tools">
			<button type="button" class="tap" onclick={spill}>{t(`play.${id}.spill`)}</button>
			<button type="button" class="tap" onclick={clean} disabled={!touched}>{t(`play.${id}.clean`)}</button>
		</p>
	</div>
	<div class="list" class:kept>
		<p class="head"><b>{t(`play.${id}.list`)}</b> <span>{t(`play.${id}.read`, { n: read, total: plan.length })}</span></p>
		<ul>
			{#each plan as c, i (i)}
				{@const l = lost[i]}
				<li style:--i={i} class:gone={!kept && l.style}>
					{#if kept || !l.style}
						<span class="when">{c.day} {c.time}</span> <b>{c.style}</b>
						<span class="who">{kept || !l.who ? c.who : t(`play.${id}.nobody`)}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	.ruin {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		min-height: 0;
	}
	.paper,
	.list {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.paper {
		background: var(--paper);
		border-right: var(--rule) solid var(--ink);
	}
	.head {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem 1vw;
		border-bottom: var(--rule) solid var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.sheet {
		position: relative;
		flex: 1;
		display: grid;
	}
	.sheet ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-auto-rows: minmax(0, 1fr);
	}
	.sheet li {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		padding: 0.3rem 1vw;
		border-bottom: 1px solid var(--ink);
		line-height: 1.15;
	}
	.sheet li:not(:nth-child(3n)) {
		border-right: 1px solid var(--ink);
	}
	.sheet b {
		font-weight: 800;
		font-size: max(1.125rem, 1.9vw);
		letter-spacing: -0.03em;
	}
	.when {
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	/* Ink goes sideways on a phone; up and down still scrolls the page. */
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		cursor: crosshair;
		touch-action: pan-y;
	}
	.tools {
		display: flex;
		gap: 0.6rem;
		padding: 0.6rem 1vw;
		border-top: var(--rule) solid var(--ink);
	}
	.list ul {
		flex: 1;
		display: grid;
		grid-auto-rows: minmax(1.6rem, 1fr);
	}
	.list li {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr) auto;
		gap: 0.6rem;
		align-items: center;
		padding: 0 1vw;
		border-bottom: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
		line-height: 1.1;
	}
	.list li:last-child {
		border-bottom: 0;
	}
	.list .gone {
		background: color-mix(in srgb, var(--ink) 9%, transparent);
	}
	/* The stored timetable comes back a line at a time. */
	.kept .head {
		background: var(--orange);
	}
	@media (prefers-reduced-motion: no-preference) {
		.kept li {
			animation: back 1ms calc(var(--i) * 45ms) both step-end;
		}
		@keyframes back {
			from {
				opacity: 0;
			}
		}
	}
	@media (max-width: 900px) {
		.ruin {
			grid-template-columns: minmax(0, 1fr);
		}
		.paper {
			border-right: 0;
			border-bottom: var(--rule) solid var(--ink);
		}
		.head,
		.tools {
			padding-inline: var(--gutter);
		}
		.sheet li {
			padding: 0.4rem 0.5rem 0.45rem var(--gutter);
		}
		/* The directory in two columns, so the page and what it does fit one screen. */
		.list ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(6, 1.6rem);
			grid-auto-flow: column;
		}
		.list li {
			grid-template-columns: minmax(0, 1fr) auto;
			padding-inline: var(--gutter) 0.5rem;
			font-size: 0.875rem;
		}
		.list li:nth-child(n + 7) {
			border-left: 1px solid var(--ink);
			padding-inline: 0.5rem var(--gutter);
		}
		.list .when {
			display: none;
		}
	}
</style>
