<script lang="ts">
	// The other side of the screen. Whoever passes between it and the lamp is in the film.
	import { t } from '#lib/i18n';
	import { walk } from '../frames';
	import fox from '../props/fox.webp';
	import knight from '../props/knight.webp';
	import owl from '../props/owl.webp';
	import sheep from '../props/sheep.webp';
	import stag from '../props/stag.webp';
	import Sprite from '../Sprite.svelte';
	import Chamber from './Chamber.svelte';
	import { arrows, clamp, grip } from './hands';
	import type { Play } from './journal.svelte';
	import { click } from './sound.svelte';
	import Spot from './Spot.svelte';

	let { moving, journal }: Play = $props();
	const company = [stag, sheep, fox, knight, owl];
	let x = $state(30);
	/** Near the lamp a shadow is large. */
	let near = $state(0.3);
	let left = $state(false);
	let step = $state(0);
	let passing = $state(0);
	let way = 0;
	function go(to: number, high = near) {
		const by = to - x;
		if (Math.abs(by) > 0.05) left = by < 0;
		way += Math.abs(by);
		step = 1 + (Math.floor(way / 2.4) % 2);
		x = clamp(to, 2, 98);
		near = clamp(high);
	}
	const cloth = grip({
		move: (at) => go(at.x * 100, 1 - at.y),
		end: () => (step = 0),
		tap: () => {
			passing++;
			click();
		}
	});
</script>

<Chamber id="wings" {moving} dark={0} lamps={[{ at: [50, 43, 40, 42], on: 0.14, flicker: true }]}>
	<div class={['cloth', { moving }]} aria-hidden="true">
		{#if passing}{#key passing}<img src={company[(passing - 1) % company.length]} alt="" />{/key}{/if}
		<span style:left="{x}%" style:width="{14 + near * 24}%" style:filter="blur({(0.05 + near * 0.28).toFixed(2)}em)" class={{ left }}><Sprite flat pose={walk[step]!} /></span>
	</div>
	<Spot at={[50, 43, 57, 49]} {journal} glint={!passing} label={t('object.shadow')} hold={cloth} onkeydown={(e) => arrows(e, (d) => go(x + d * 5))} />
</Chamber>

<style>
	.cloth {
		position: absolute;
		left: 21.8%;
		top: 18.4%;
		width: 56.4%;
		height: 48.6%;
		overflow: hidden;
		mix-blend-mode: multiply;
		color: #2b1a12;
		opacity: 0.82;
		mask-image: linear-gradient(90deg, transparent, black 2% 98%, transparent);
	}
	span {
		position: absolute;
		bottom: 1%;
		translate: -50% 0;
	}
	.left :global(svg) {
		scale: -1 1;
	}
	img {
		position: absolute;
		bottom: 1%;
		left: 34%;
		width: 34%;
		filter: brightness(0) blur(3px) opacity(0.8);
	}
	.moving img {
		animation: pass 7s linear both;
	}
	@keyframes pass {
		from { left: 102%; }
		to { left: -40%; }
	}
</style>
