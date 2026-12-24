<script lang="ts">
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
</script>

<Chamber id="desk" {moving} dark={journal.night ? 0.6 : 0}>
	{#if !journal.did('crank')}
		<Thing item="crank" at={[50.5, 47, 20]} turn={-24} />
		<Spot at={[50.5, 47, 26, 46]} {journal} does="crank" label={t('item.crank')} />
	{/if}
</Chamber>
