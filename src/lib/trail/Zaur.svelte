<script module lang="ts">
	// mountZaur owns a full-window canvas. Render its original frames inside the
	// trail instead, so ordinary page scrolling controls where he stands.
	import {
		SPRITE_FRAMES,
		SPRITE_GRID_H,
		SPRITE_GRID_W,
		pixelColor,
		type FrameId
	} from '../../../node_modules/@nomideusz/zaur-world/dist/sprite-frames.js';

	function frame(id: FrameId) {
		const paths: Record<string, string> = {};
		SPRITE_FRAMES[id].forEach((row, y) => {
			for (let x = 0; x < row.length; x++) {
				const color = pixelColor(id, x, y);
				if (color) paths[color] = (paths[color] ?? '') + `M${x} ${y}h1v1h-1z`;
			}
		});
		return Object.entries(paths);
	}

	const idle = frame('idle');
	const blink = frame('blink');
	const look = frame('look_up');
	const surprised = frame('surprise');
	const walk = [idle, frame('walk_a'), frame('walk_b')];
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { t } from '#lib/i18n';

	let { step = 0, facingLeft = false }: { step?: number; facingLeft?: boolean } = $props();
	let resting = $state.raw(idle);
	let jumping = $state(false);
	const pose = $derived(jumping ? surprised : step ? walk[step] : prefersReducedMotion.current ? idle : resting);
	let reset: ReturnType<typeof setTimeout>;
	let hop: Animation | undefined;

	onMount(() => {
		// Once per stop, a short look around and the demo's 130ms blink.
		const glance = setTimeout(() => (resting = look), 1600);
		const blinkStart = setTimeout(() => (resting = blink), 2800);
		const blinkEnd = setTimeout(() => (resting = idle), 2930);
		return () => {
			clearTimeout(glance);
			clearTimeout(blinkStart);
			clearTimeout(blinkEnd);
			clearTimeout(reset);
			hop?.cancel();
		};
	});

	function jump(event: MouseEvent) {
		if (jumping) return;
		jumping = true;
		const sprite = (event.currentTarget as HTMLButtonElement).querySelector('svg');
		if (prefersReducedMotion.current || !sprite?.animate) {
			reset = setTimeout(() => (jumping = false), 450);
			return;
		}
		hop = sprite.animate(
			[
				{ transform: 'translateY(0)', easing: 'cubic-bezier(.2,.6,.5,1)' },
				{ transform: 'translateY(-64%)', offset: 0.46, easing: 'cubic-bezier(.5,0,.8,.4)' },
				{ transform: 'translateY(0)' }
			],
			450
		);
		hop.onfinish = hop.oncancel = () => (jumping = false);
	}
</script>

<button type="button" aria-label={t('trail.jump')} onclick={jump} class={{ facingLeft, jumping }}>
	<svg viewBox="0 0 {SPRITE_GRID_W} {SPRITE_GRID_H}" shape-rendering="crispEdges" aria-hidden="true">
		{#each pose as [fill, d] (fill)}
			<path {fill} {d} />
		{/each}
	</svg>
</button>

<style>
	button {
		width: 100%;
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		touch-action: manipulation;
	}
	svg {
		display: block;
		width: 100%;
	}
	.facingLeft {
		scale: -1 1;
	}
</style>
