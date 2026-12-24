<script lang="ts">
	import { untrack } from 'svelte';
	import { t } from '#lib/i18n';
	import { negative } from '../rooms';
	import { focus, type Play } from './journal.svelte';
	import type { Loft } from '../film/loft';
	import { grip, type Point } from './hands';
	import Spot from './Spot.svelte';

	let { moving, journal, discover }: Play = $props();
	let veil: HTMLCanvasElement;
	let taps = 0;
	let last: Point | undefined;
	const areas = new Set<number>();
	/** The room with depth, where the graphics card can draw it. The two pictures below do without. */
	let loft = $state.raw<Loft>();

	// Only the area under the fingertip is redrawn. Track the discovery in
	// cells of the visible arch without reading pixels back from the GPU.
	function rub(at: Point) {
		const ctx = veil.getContext('2d')!;
		ctx.globalCompositeOperation = 'destination-out';
		const a = last ?? at;
		const steps = Math.ceil(Math.hypot(at.x - a.x, at.y - a.y) * 52);
		for (let i = 0; i <= steps; i++) {
			const u = i / (steps || 1);
			const x = (a.x + (at.x - a.x) * u) * 896;
			const y = (a.y + (at.y - a.y) * u) * 504;
			loft?.rub(x, y);
			const edge = ctx.createRadialGradient(x, y, 16, x, y, 66);
			edge.addColorStop(0, 'black');
			edge.addColorStop(1, 'transparent');
			ctx.fillStyle = edge;
			ctx.fillRect(x - 66, y - 66, 132, 132);
			if (x > 212 && x < 684 && y > 6 && y < 465) areas.add(Math.floor(x / 40) + Math.floor(y / 40) * 24);
		}
		last = at;
		if (areas.size >= 12) reveal();
	}

	function restore() {
		areas.clear();
		last = undefined;
		const ctx = veil.getContext('2d')!;
		ctx.globalCompositeOperation = 'source-over';
		const original = veil.parentElement!.querySelector<HTMLImageElement>('.still')!;
		ctx.drawImage(original, 0, 0, 896, 504);
		taps = 0;
		journal.moonlit = false;
	}

	const deepen = (node: HTMLElement) => {
		if (!untrack(() => moving)) return;
		let turning = 0;
		let gone = false;
		const size = () => loft?.size();
		void import('../film/loft').then((film) => film.loft()).then((made) => {
			// Whoever has begun to rub keeps what is under their hand.
			if (gone || areas.size || taps) return;
			node.append(made.canvas);
			made.reset(journal.moonlit);
			made.size();
			made.draw(performance.now(), false);
			loft = made;
			addEventListener('resize', size);
			turning = requestAnimationFrame(function live(now) {
				turning = requestAnimationFrame(live);
				made.night(journal.moonlit);
				made.draw(now, moving);
			});
		}).catch((error) => console.warn('The loft stays a picture.', error));
		return () => {
			gone = true;
			cancelAnimationFrame(turning);
			removeEventListener('resize', size);
			loft?.canvas.remove();
			loft = undefined;
		};
	};
	function lean(event: PointerEvent & { currentTarget: HTMLElement }) {
		const box = event.currentTarget.getBoundingClientRect();
		loft?.lean((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
	}

	function reveal() {
		discover();
		journal.moonlit = true;
	}
	const polish = grip({
		start: (at) => { last = undefined; if (!journal.moonlit) rub(at); },
		move: (at) => { if (!journal.moonlit) rub(at); },
		tap: () => {
			if (journal.moonlit) return restore();
			// A sequence of taps or key presses traces the same path to the bird.
			if (++taps === 1) rub({ x: .5, y: .57, angle: 0 });
			else if (taps === 2) rub({ x: .415, y: .445, angle: 0 });
			else reveal();
		}
	});
</script>

<img class="night" src={negative('night')} alt="" />
<canvas class={{ gone: journal.moonlit }} bind:this={veil} width="1672" height="941"
	{@attach (node) => {
		const original = node.parentElement!.querySelector<HTMLImageElement>('.still')!;
		const paint = node.getContext('2d')!;
		paint.setTransform(node.width / 896, 0, 0, node.height / 504, 0, 0);
		paint.drawImage(original, 0, 0, 896, 504);
	}}></canvas>
<div class={['loft', { deep: loft }]} {@attach deepen}></div>
<div class={['spark', { active: moving }]}></div>
<button class="prop glass" type="button" aria-pressed={journal.moonlit} aria-label={t('object.kruk')} onpointermove={lean}
	{@attach focus} {@attach polish}></button>
<Spot at={[90.5, 34, 19, 56]} {journal} to="works" label={t('door.works')} />
<Spot at={[7, 26, 15, 52]} {journal} to="works" label={t('door.works')} glint={false} />

<style>
	.loft { opacity: 0; }
	.deep { opacity: 1; transition: opacity .4s; }
	.loft :global(canvas) { display: block; width: 100%; height: 100%; }
	canvas, .night, .loft { position: absolute; inset: 0; width: 100%; height: 100%; }
	canvas { transition: opacity .65s; }
	.gone { opacity: 0; }
	.glass { width: 100%; height: 100%; left: 50%; top: 50%; cursor: grab; }
	.glass:active { cursor: grabbing; }
	.glass:focus-visible { outline-offset: -6px !important; }
	.glass:hover { background: none !important; }
	.spark { position: absolute; left: 50%; top: 52%; width: 8%; translate: -50% -50%; aspect-ratio: 1; background: var(--gold); }
	.active { animation: gleam 3s ease-in-out infinite; }
	@keyframes gleam {
		0%, 62%, 100% { opacity: 0; }
		21% { opacity: .86; transform: translate(-56%,45%); }
	}
</style>
