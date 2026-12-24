<script lang="ts">
	import { t } from '#lib/i18n';
	import { scenes } from '../scenes';
	import Sprite from '../Sprite.svelte';
	import { poses } from '../frames';
	import { focus, type Play } from './journal.svelte';
	import { arrows, clamp, grip } from './hands';
	import Card from './Card.svelte';
	import Spot from './Spot.svelte';

	let { moving, discover, journal }: Play = $props();
	let channel = $state(0);
	let paddle = $state(50);
	let x = $state(50);
	let y = $state(78);
	let vx = 24;
	let vy = -52;
	let live = $state(false);
	let bulbs = $state(Array<boolean>(12).fill(true));
	const won = $derived(!bulbs.includes(true));
	function tune() {
		channel = (channel + 1) % 3;
		discover();
	}
	function aim(u: number) {
		paddle = clamp(u * 100, 13, 87);
		if (!live) x = paddle;
	}
	function serve() {
		if (channel) {
			tune();
			return;
		}
		discover();
		if (won) {
			bulbs.fill(true);
			live = false;
			y = 78;
			x = paddle;
			return;
		}
		if (!moving) {
			// In the still version, a press clears a bulb from the chosen column.
			const col = clamp(Math.floor(paddle / 16.67), 0, 5);
			const hit = bulbs[col + 6] ? col + 6 : bulbs[col] ? col : bulbs.lastIndexOf(true);
			bulbs[hit] = false;
			return;
		}
		if (!live) {
			vx = paddle > 50 ? -24 : 24;
			vy = -52;
			live = true;
		}
	}
	const play = grip({
		start: (at) => aim(at.x),
		move: (at) => aim(at.x),
		end: (_, dragged) => { if (dragged && channel === 0 && !live) serve(); },
		tap: serve
	});
	function tick(dt: number) {
		x += vx * dt;
		y += vy * dt;
		if (x <= 5 || x >= 95) {
			vx = x <= 5 ? Math.abs(vx) : -Math.abs(vx);
			x = clamp(x, 5, 95);
		}
		if (y < 6) vy = Math.abs(vy);
		for (let i = 0; i < bulbs.length; i++) {
			if (!bulbs[i]) continue;
			if (Math.abs(x - (15 + i % 6 * 14)) < 6.6 && Math.abs(y - (19 + Math.floor(i / 6) * 17)) < 8) {
				bulbs[i] = false;
				vy = -vy;
				break;
			}
		}
		if (vy > 0 && y > 78 && y < 87 && Math.abs(x - paddle) < 15) {
			vy = -58;
			vx = (x - paddle) * 3.2;
		}
		if (y > 99) {
			live = false;
			x = paddle;
			y = 78;
		}
	}
	$effect(() => {
		if (!moving || channel !== 0 || !live || won) return;
		let last = performance.now();
		let frame = requestAnimationFrame(function loop(now) {
			tick(Math.min(.035, (now - last) / 1000));
			last = now;
			frame = requestAnimationFrame(loop);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<button type="button" class="prop tv" aria-label={t('object.kompi')} {@attach focus} {@attach play}
	onkeydown={(e) => arrows(e, (d) => aim(paddle / 100 + d * .1))}
	onpointermove={(e) => {
		if (e.pointerType === 'mouse') {
			const box = e.currentTarget.getBoundingClientRect();
			aim((e.clientX - box.left) / box.width);
		}
	}}>
	{#key channel}
		<span class="tube" aria-hidden="true">
			{#if won && channel === 0}
				<span class="winner"><Sprite pose={poses.surprise} /></span>
			{:else if channel === 0}
				{#each bulbs as lit, i (i)}
					{#if lit}
						<svg class="lamp" style:left="{15 + i % 6 * 14}%" style:top="{19 + Math.floor(i / 6) * 17}%" viewBox="0 0 16 21">
							<path fill={i < 6 ? '#ffc579' : '#9ee5cf'} d="M5 14v-2a6 6 0 1 1 6 0v2zm0 2h6v2H5zm2 3h2v1H7z" />
						</svg>
					{/if}
				{/each}
				<span class="ball" style:left="{x}%" style:top="{y}%"></span>
				<span class="paddle" style:left="{paddle}%"></span>
			{:else if channel === 1}
				<img src={scenes.valley.art} alt="" />
				<span class="little"><Sprite pose={poses.look_up} /></span>
			{:else if journal.postcard}
				<Card ink={journal.postcard} />
			{:else}
				<span class="bars"></span>
			{/if}
		</span>
	{/key}
</button>
<button type="button" class="prop knob" onclick={tune} aria-label={t('object.tune')}>
	<span style:rotate="{channel * 120}deg"></span>
</button>
<Spot at={[73.5, 55, 9, 36]} {journal} to="behind" label={t('door.behind')} />

<style>
	.tv { left: 47.15%; top: 54.7%; width: 23%; height: 33%; border-radius: 15% / 23%; overflow: hidden; cursor: ew-resize; }
	.tube, .tv::after { position: absolute; inset: 0; border-radius: inherit; }
	.tube { background: #0e2925; opacity: .9; animation: tune .28s steps(6); }
	@keyframes tune { from { scale: 1 .01; filter: brightness(3); } }
	.tv::after {
		content: ''; box-shadow: inset 0 0 2rem .4rem #0d1d19;
		background: radial-gradient(ellipse at 23% 10%, #fffef825, transparent 53%), repeating-linear-gradient(#18282845 0 1px, transparent 1px 3px);
	}
	.lamp, .ball, .paddle, .winner { position: absolute; translate: -50% -50%; }
	.lamp { width: 6.8%; filter: drop-shadow(0 1px 5px #f4ecb24a); }
	.ball { width: 3%; aspect-ratio: 1; background: #fff3cc; border-radius: 100%; }
	.paddle { width: 25%; height: 3.5%; top: 84%; background: #fb7554; }
	.knob { left: 63.5%; top: 51%; width: 8%; height: 30%; border-radius: 40%; }
	.knob span {
		position: absolute; width: 54%; aspect-ratio: 1; left: 48.5%; top: 23%; translate: -50% -50%;
		border-radius: 50%; transition: rotate .35s var(--cut);
		background: var(--negative) calc(var(--w) * -.6122) calc(var(--h) * -.3905) / var(--w) var(--h);
	}
	.winner { width: 35%; left: 50%; top: 50%; animation: leap .84s infinite alternate; }
	.little { position: absolute; width: 17%; left: 28%; bottom: 8%; animation: leap .78s infinite alternate; }
	@keyframes leap { to { transform: translateY(-42%); } }
	img { width: 100%; height: 100%; object-fit: cover; filter: sepia(.35); }
	.tube :global(.paper) { position: absolute; top: 50%; translate: 0 -50%; }
	.bars { display: block; height: 100%; background: linear-gradient(90deg, #dddbbb 0 18%,#e0c158 18% 34%,#64bfa6 34% 50%,#db5041 50% 66%,#8d698c 66% 82%,#325268 82%); }
</style>
