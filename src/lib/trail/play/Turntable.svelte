<script lang="ts">
	import { t } from '#lib/i18n';
	import lantern from '../props/lantern.webp';
	import { focus, type Play } from './journal.svelte';
	import { arrows, clamp, grip } from './hands';
	import Spot from './Spot.svelte';

	let { journal, moving, discover }: Play = $props();
	let angle = $state(0);
	let speed = $state(0);
	let held = $state(false);
	let before = 0;
	let distance = 0;
	let last = 0;
	let count = $state(0);
	function release() {
		discover();
		count++;
		journal.lanterns = Math.min(12, journal.lanterns + 1);
	}
	function spin(direction: number) {
		if (!moving) angle += 90 * direction;
		speed = 225 * direction;
		release();
	}
	const scratch = grip({
		start: () => { before = count; speed = 0; held = true; last = performance.now(); },
		move: (_, __, delta) => {
			const now = performance.now();
			speed = clamp(delta * 1000 / Math.max(12, now - last), -550, 550);
			last = now;
			angle += delta;
			distance += Math.abs(delta);
			if (distance > 68) { distance %= 68; release(); }
		},
		end: (_, dragged) => {
			held = false;
			if (dragged && count === before) release();
		},
		tap: () => spin(1)
	});
	const rolling = $derived(moving && !held && Math.abs(speed) > 1);
	$effect(() => {
		if (!rolling) return;
		let prev = performance.now();
		let frame = requestAnimationFrame(function run(now) {
			const dt = Math.min(.05, (now - prev) / 1000);
			prev = now;
			angle += speed * dt;
			speed *= Math.exp(-dt * .71);
			frame = requestAnimationFrame(run);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<div class="light" style:opacity={Math.min(1, Math.abs(speed) / 200)} style:transform="translateX({Math.sin(angle * Math.PI / 180) * 55}%)"></div>
<div class="disc"><div style:rotate="{angle}deg"></div></div>
{#each Array.from({length: Math.min(count, 12)}, (_, i) => count - i) as n (n)}
	<img class="lantern" style:--x="{(n * 17 % 30) - 15}" style:--up="{16 + (n * 13 % 40)}" src={lantern} alt="" />
{/each}
<button class="prop vinyl" type="button" aria-label={t('object.festivals')} {@attach focus} {@attach scratch}
	onkeydown={(e) => arrows(e, spin)}></button>
<button class="prop lights" type="button" aria-label={t('object.lantern')} onclick={release}></button>
<Spot at={[90, 56, 17, 40]} {journal} to="backstage" label={t('door.backstage')} />

<style>
	.vinyl { left: 50%; top: 67%; width: 36%; height: 33%; border-radius: 50%; cursor: grab; }
	.vinyl:active { cursor: grabbing; }
	.lights { left: 50%; top: 18%; width: 14%; height: 33%; }
	.disc {
		position: absolute; left: 47.4%; top: 68.5%; width: 25%; height: 9%; translate: -50% -50%;
		border-radius: 100%; overflow: hidden;
	}
	.disc div {
		position: absolute; width: 100%; aspect-ratio: 1; top: 50%; translate: 0 -50%;
		background: conic-gradient(transparent 0 20%, #ffebba58, transparent 28% 70%, #ffebba54, transparent 80%);
	}
	.light {
		position: absolute; top: 5%; left: 31%; width: 38%; height: 65%; pointer-events: none;
		background: radial-gradient(closest-side, #ffd78372, transparent);
	}
	.lantern {
		position: absolute; left: calc(50% + 1% * var(--x)); top: calc(61% - 1% * var(--up)); width: 4.6%; translate: -50% -50%;
		animation: float 6s cubic-bezier(.27,.49,.59,1) both;
	}
	@keyframes float {
		from {
			transform: translate(calc(var(--w) * var(--x) * -.01), calc(var(--h) * (var(--up) + 6) * .01)) scale(.28);
			opacity: .62;
		}
		28% { transform: translate(0, calc(var(--h) * (var(--up) - 25) * .01)) scale(1); opacity: 1; }
		76% { opacity: .95; }
		to { transform: translate(calc(var(--w) * var(--x) * .006), calc(var(--h) * (var(--up) - 75) * .01)) scale(.55); opacity: 0; }
	}
</style>
