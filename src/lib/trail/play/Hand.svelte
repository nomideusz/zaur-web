<script lang="ts">
	// One thing out of the pocket, held up and turned round. It is drawn for real while it is
	// here, and stays a picture where that cannot be done.
	import { t } from '#lib/i18n';
	import { image } from './items';
	import { focus } from './journal.svelte';
	import type { Solid } from '../film/objects';

	let { item, moving, close }: { item: Solid; moving: boolean; close: () => void } = $props();
	let real = $state(false);
	let hand: ReturnType<typeof import('../film/objects').createHand> | undefined;
	let holding: { id: number; x: number; y: number } | undefined;
	let turned = false;

	function hold(canvas: HTMLCanvasElement) {
		let left = false;
		let turning = 0;
		const size = () => hand?.size(canvas.offsetWidth, canvas.offsetHeight);
		void import('../film/objects')
			.then(({ createHand }) => {
				if (left) return;
				hand = createHand(canvas);
				size();
				hand.hold(item);
				addEventListener('resize', size);
				let last = performance.now();
				turning = requestAnimationFrame(function live(now) {
					turning = requestAnimationFrame(live);
					hand!.draw(moving ? Math.min(0.05, (now - last) / 1000) : 0, !!holding);
					last = now;
				});
				real = true;
			})
			.catch((error) => console.warn('It stays a picture.', error));
		return () => {
			left = true;
			cancelAnimationFrame(turning);
			removeEventListener('resize', size);
			hand?.dispose();
			hand = undefined;
		};
	}
	function move(event: PointerEvent) {
		if (holding?.id !== event.pointerId) return;
		const [x, y] = [event.clientX - holding.x, event.clientY - holding.y];
		if (Math.abs(x) + Math.abs(y) > 3) turned = true;
		if (!turned) return;
		holding = { id: event.pointerId, x: event.clientX, y: event.clientY };
		hand?.turn(x * 0.011, y * 0.011);
	}
	function keys(event: KeyboardEvent) {
		const way = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.3], ArrowDown: [0, 0.3] }[event.key];
		if (!way) return;
		event.preventDefault();
		hand?.turn(way[0]!, way[1]!);
	}
</script>

<div class={['hand', { moving }]}>
	<button
		type="button"
		aria-label="{t('item.' + item)}. {t('trail.close')}"
		{@attach focus}
		onpointerdown={(event) => {
			turned = false;
			holding = { id: event.pointerId, x: event.clientX, y: event.clientY };
			event.currentTarget.setPointerCapture(event.pointerId);
		}}
		onpointermove={move}
		onpointerup={() => (holding = undefined)}
		onpointercancel={() => (holding = undefined)}
		onkeydown={keys}
		onclick={(event) => {
			if (!turned || !event.detail) close();
			turned = false;
		}}
	>
		{#if !real}<img src={image(item)} alt="" />{/if}
		<canvas class={{ real }} {@attach hold}></canvas>
	</button>
</div>

<style>
	.hand {
		position: absolute;
		inset: 0;
		background: radial-gradient(circle, #0b2f33d9, #050f10f2 72%);
	}
	.moving {
		animation: raise 0.4s cubic-bezier(0.16, 1, 0.3, 1);
	}
	@keyframes raise {
		from {
			opacity: 0;
			transform: translateY(6%);
		}
	}
	button {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		padding: 0;
		background: none;
		cursor: grab;
		touch-action: none;
	}
	button:active {
		cursor: grabbing;
	}
	button:focus-visible {
		outline: 2px solid var(--cream);
		outline-offset: -8px;
	}
	canvas,
	img {
		position: absolute;
		left: 50%;
		top: 50%;
		translate: -50% -50%;
		width: min(100vw, 92dvh);
		height: min(100vw, 92dvh);
	}
	img {
		width: min(52vw, 48dvh);
		height: auto;
	}
	canvas {
		opacity: 0;
	}
	.real {
		opacity: 1;
	}
</style>
