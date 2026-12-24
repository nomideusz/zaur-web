<script lang="ts">
	import { t } from '#lib/i18n';
	import Sprite from '../Sprite.svelte';
	import { poses, walk } from '../frames';
	import { focus, type Play } from './journal.svelte';
	import { arrows, clamp, grip } from './hands';
	import Spot from './Spot.svelte';

	let { moving, journal, discover }: Play = $props();
	// svelte-ignore state_referenced_locally (the room is made anew for every visit)
	let dark = $state(journal.night && !journal.lit('fixtar'));
	let opening = $state(0);
	let held = $state(false);
	let far = $state(false);
	let jump = $state(0);
	let step = $state(0);
	let x = $state(58.35);
	const free = $derived(journal.freed);
	const swing = $derived(held ? opening : free ? 106 : 0);

	function unlatch(open: boolean) {
		journal.freed = open;
		x = 58.35;
		far = false;
		if (open) discover();
	}
	function lamp() {
		dark = !dark;
		if (free) {
			far = true;
			x = dark ? 47.3 : 58.35;
		}
	}
	const pull = grip({
		start: () => { opening = swing; held = true; },
		move: (at, first) => opening = clamp((free ? 106 : 0) + (free ? -1 : 1) * Math.abs(at.x - first.x) * 280, 0, 110),
		end: (_, dragged) => { held = false; if (dragged) unlatch(opening > 36); },
		tap: () => unlatch(!free)
	});
	function walkTo(percent: number) {
		far = true;
		x = clamp(percent, 34, 66);
		jump++;
	}
	const table = grip({
		start: (at) => walkTo(29 + at.x * 42),
		move: (at) => x = clamp(29 + at.x * 42, 34, 66)
	});
	$effect(() => {
		if (!moving || !free) return;
		if (!far) return;
		const feet = setInterval(() => step = 1 - step, 170);
		const stand = setTimeout(() => far = false, 560);
		return () => {
			clearInterval(feet);
			clearTimeout(stand);
		};
	});
</script>

<div class={['light', { dark }]}></div>
<div class={['bulb', { dark }]}></div>
<div class={['doors', { held, dark }]} style:--swing="{swing}deg">
	<b></b><b></b>
</div>
{#if dark}
	<div class="window">{#if !free}<span><Sprite flat pose={poses.look_up} /></span>{/if}</div>
{/if}
<button class="prop model" type="button" aria-label={t('object.fixtar')} aria-pressed={free} {@attach focus} {@attach pull}
	onkeydown={(e) => arrows(e, (d) => unlatch(d > 0))}></button>
<button class="prop switch" type="button" aria-label={t('object.lamp')} aria-pressed={!dark} onclick={lamp}></button>
{#if free}
	<div class={['visitor', { left: x < 52 }]} style:left="{x}%">
		{#key jump}
			<div class="hop"><Sprite pose={far && moving ? walk[step + 1] : poses.look_up} /></div>
		{/key}
	</div>
	<button type="button" class="prop bench" aria-label={t('object.walk')} {@attach table} onkeydown={(e) => arrows(e, (d) => walkTo(x + d * 6))}
		onclick={(e) => { if (!e.detail) walkTo(x > 53 ? 43 : 60); }}></button>
{/if}
<Spot at={[33.9, 96, 20, 9]} upright={[43, 96]} {journal} to="drawer" label={t('door.drawer')} />
{#if journal.open('within')}<Spot at={[58.35, 64.4, 11, 25]} {journal} to="within" label={t('door.within')} />{/if}

<style>
	.model { left: 53.5%; top: 57%; width: 26%; height: 34%; cursor: ew-resize; }
	.light { position: absolute; inset: 0; background: #061521; opacity: 0; transition: opacity .25s; }
	.light.dark { opacity: .73; }
	.switch { left: 52.3%; top: 14%; width: 25.5%; height: 28%; border-radius: 40%; }
	.bulb { position: absolute; left: 59.9%; top: 49.5%; translate: -50% -50%; width: 13%; aspect-ratio: 1; background: var(--gold); }
	.bulb.dark { opacity: .2; }
	.window {
		position: absolute; translate: -50% -50%; left: 47.3%; top: 60.3%; width: 6.35%; height: 11.6%;
		background: var(--negative) calc(var(--w) * -.44125) calc(var(--h) * -.545) / var(--w) var(--h);
		clip-path: polygon(0 11%, 100% 0, 100% 95%, 0 100%); color: #302316;
	}
	.window span { position: absolute; width: 61%; bottom: 4%; left: 17%; animation: peek 650ms var(--cut); }
	@keyframes peek { from { transform: translateY(110%); } }
	.doors {
		position: absolute; translate: -50% -50%; left: 58.35%; top: 64.35%; width: 8.7%; height: 21.75%;
		display: flex; perspective: calc(var(--h) * .55);
		background: linear-gradient(#1b1006ad, transparent 75%), url('../rooms/fixtar.webp') 47% 60% / auto 100%;
	}
	.doors b {
		width: 50%; height: 100%; background: var(--negative) calc(var(--w) * -.54) calc(var(--h) * -.53475) / var(--w) var(--h);
		transform-origin: left center; transform: rotateY(calc(-1 * var(--swing)));
		transition: transform 620ms var(--cut);
	}
	.held b { transition: none; }
	.dark b { filter: brightness(.28); }
	.doors b + b { transform-origin: right center; transform: rotateY(var(--swing)); background-position-x: calc(var(--w) * -.5835); }
	.bench { left: 50%; top: 82%; width: 42%; height: 16%; cursor: pointer; }
	.visitor {
		position: absolute; top: 83.3%; width: 6%; translate: -50% -100%;
		transition: left .5s ease-out; pointer-events: none; animation: walkout .8s var(--cut);
	}
	.visitor::before { content: ''; position: absolute; inset: 92% 10% -4%; background: #281709a6; border-radius: 50%; filter: blur(2px); }
	.left .hop { scale: -1 1; }
	.hop { animation: jump .44s ease-out; }
	@keyframes walkout { from { top: 73%; opacity: 0; scale: .36; } }
	@keyframes jump { 45% { transform: translateY(-42%); } }
</style>
