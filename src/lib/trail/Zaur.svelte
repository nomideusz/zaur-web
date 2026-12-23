<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { t } from '#lib/i18n';
	import { poses, walk, type Pose, type Rest } from './frames';
	import Sprite from './Sprite.svelte';

	/** `mood` is what he makes of whoever is passing. */
	let {
		step = 0,
		facingLeft = false,
		rest,
		mood
	}: { step?: number; facingLeft?: boolean; rest?: Rest; mood?: 'look_up' | 'surprise' } = $props();
	let resting = $state.raw<Pose>(poses.idle);
	let jumping = $state(false);
	const pose = $derived.by(() => {
		if (jumping || mood === 'surprise') return poses.surprise;
		// Head up on every other step: he keeps walking, and nearly watches the path.
		if (mood && step !== 2) return poses.look_up;
		if (step) return walk[step];
		return prefersReducedMotion.current ? poses.idle : resting;
	});
	let reset: ReturnType<typeof setTimeout>;
	let hop: Animation | undefined;

	onMount(() => {
		// At each stop a short look around and the demo's 130ms blink; then he settles in.
		const acts: [number, Pose][] = [
			[1600, poses.look_up],
			[2800, poses.blink],
			[2930, poses.idle]
		];
		if (rest) acts.push([5200, poses[rest]]);
		const timers = acts.map(([after, pose]) => setTimeout(() => (resting = pose), after));
		return () => {
			timers.forEach(clearTimeout);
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
	<Sprite {pose} />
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
	.facingLeft {
		scale: -1 1;
	}
</style>
