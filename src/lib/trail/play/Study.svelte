<script lang="ts">
	// The room with somebody in its window. Nobody is in it.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import { poses } from '../frames';
	import ball from '../props/ball.webp';
	import Sprite from '../Sprite.svelte';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	let lamp = $state(true);
	let hops = $state(0);
	let quiet: ReturnType<typeof setTimeout>;
	let seen = $state(false);
	onDestroy(() => clearTimeout(quiet));
	/** He has seen who is at the window. */
	function wave() {
		hops++;
		seen = true;
		sound.star(4);
		clearTimeout(quiet);
		quiet = setTimeout(() => (seen = false), 1600);
	}
</script>

<Chamber
	id="study"
	{moving}
	dark={lamp ? (journal.night ? 0.42 : 0.05) : 0.72}
	lamps={[
		{ at: [14, 48, 20, 34], on: lamp ? 0.4 : 0 },
		{ at: [90.5, 45, 6, 48], ink: [0.6, 1, 0.8], on: 0.4, flicker: true }
	]}
>
	<Thing at={[49.4, 49.6, 3.9]}>
		{#key hops}<div class={['below', { hop: hops && moving }]}><Sprite pose={seen ? poses.surprise : poses.look_up} /></div>{/key}
	</Thing>
	<Spot at={[52, 31, 18, 54]} {journal} glint={false} label={t('object.window')} press={wave} />
	<Spot at={[13, 45, 11, 24]} {journal} glint={false} label={t('object.lamp')} press={() => ((lamp = !lamp), sound.lamp())} />
	{#if !journal.did('basket')}
		<Thing src={ball} at={[68.2, 83.5, 5]} light={journal.night ? 0.5 : 0.72} />
		<Spot at={[68.2, 83, 10, 17]} {journal} does="basket" label={t('object.paper')} />
	{/if}
	<Spot at={[91.5, 46, 13, 80]} {journal} to="radio" label={t('door.radio')} />
</Chamber>

<style>
	.below {
		filter: brightness(0.62) saturate(0.8) drop-shadow(0 2px 1px #0008);
	}
	.hop {
		animation: hop 0.42s ease-out 2;
	}
	@keyframes hop {
		45% { transform: translateY(-46%); }
	}
</style>
