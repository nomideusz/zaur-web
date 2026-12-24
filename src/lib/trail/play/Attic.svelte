<script lang="ts">
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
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
	{#if burning}
		<Thing at={[48.9, 66, 3]} tall={2.4}><i class={{ moving }}></i></Thing>
	{:else}
		<Spot at={[49, 81, 15, 24]} {journal} does="candle" glint={journal.night} label={t('object.candle')} />
	{/if}
</Chamber>

<style>
	i {
		position: absolute;
		inset: 0;
		border-radius: 50% 50% 46% 46% / 72% 72% 28% 28%;
		background: radial-gradient(ellipse at 50% 74%, #fffbe0 12%, #ffd268 45%, #ff8a2c 78%, transparent);
		box-shadow: 0 0 2.4rem 0.7rem #ffb95480;
		transform-origin: 50% 100%;
	}
	.moving {
		animation: burn 1.3s ease-in-out infinite alternate;
	}
	@keyframes burn {
		30% { transform: scale(0.94, 1.06) skewX(2deg); }
		65% { transform: scale(1.04, 0.95) skewX(-3deg); }
		100% { transform: scale(0.97, 1.03); }
	}
</style>
