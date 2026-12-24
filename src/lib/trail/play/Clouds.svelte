<script lang="ts">
	// The jetty under the canopy. Something down there comes to look when there is a light.
	import { t } from '#lib/i18n';
	import whale from '../props/whale.webp';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import { bowl, lamp as click } from './sound.svelte';
	import Spot from './Spot.svelte';

	let { moving, journal }: Play = $props();
	let lit = $state(false);
	let passed = $state(0);
	function light() {
		lit = !lit;
		click();
		if (!lit) return;
		passed++;
		journal.heard = t('object.whale');
		setTimeout(() => bowl(0.09), 2600);
	}
</script>

<Chamber id="clouds" {moving} drift={[42, 100, 0.62, 1]} lamps={[{ at: [68, 36, 34, 50], on: lit ? 0.9 : 0, flicker: true }, { at: [68.1, 35.6, 3.4, 8], on: lit ? 1 : 0 }]}>
	{#if passed}
		{#key passed}<div class={['deep', { moving }]}><img src={whale} alt="" /></div>{/key}
	{/if}
	<Spot at={[68.1, 35, 9, 24]} {journal} glint={!lit} label={t('object.boat')} pressed={lit} press={light} />
</Chamber>

<style>
	/* It never comes nearer than the far side of the boat. */
	.deep {
		position: absolute;
		inset: 0 0 48.5%;
		overflow: hidden;
		mask-image: linear-gradient(black 80%, transparent);
		transform: translate(calc(var(--lx, 0px) * -0.45), calc(var(--ly, 0px) * -0.45));
	}
	img {
		position: absolute;
		left: 14%;
		top: 62%;
		width: 34%;
		filter: brightness(0.72) saturate(0.8);
	}
	.moving img {
		animation: breach 9s 1.4s cubic-bezier(0.4, 0.1, 0.6, 0.9) both;
	}
	@keyframes breach {
		0% { transform: translate(62%, 90%) rotate(24deg); }
		45% { transform: translate(18%, -34%) rotate(4deg); }
		60% { transform: translate(-6%, -30%) rotate(-6deg); }
		100% { transform: translate(-58%, 100%) rotate(-30deg); }
	}
</style>
