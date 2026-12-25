<script lang="ts">
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import Flame from './Flame.svelte';
	import type { Play } from './journal.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	const burning = $derived(journal.did('candle'));
</script>

<Chamber
	id="attic"
	{moving}
	dark={journal.night ? 0.55 : 0}
	lamps={[{ at: [49, 62, 46, 62], on: burning ? 0.85 : 0, flicker: true }]}
>
	{#if !journal.did('mirror')}
		<Thing item="mirror" at={[19, 59, 13.5]} turn={14} light={0.85} />
		<Spot at={[17, 60, 28, 46]} {journal} does="mirror" label={t('item.mirror')} />
	{/if}
	{#if !journal.did('cage')}
		<Thing item="scrap" at={[70.2, 78.6, 6.4]} tall={0.6} turn={-7} light={journal.night ? 0.45 : 0.8} class="caged" />
		<Spot at={[69, 69, 14, 40]} {journal} does="cage" label={t('object.cage')} />
	{/if}
	{#if burning}
		<Thing at={[48.9, 66, 3]} tall={2.4}><Flame {moving} /></Thing>
	{:else}
		<Spot at={[49, 81, 15, 24]} {journal} does="candle" glint={journal.night} label={t('object.candle')} />
	{/if}
</Chamber>

<style>
	/* It lies behind the bars, which are in the picture. */
	:global(.caged) {
		mask-image: repeating-linear-gradient(90deg, transparent 0 9%, #000 11% 24%);
	}
</style>
