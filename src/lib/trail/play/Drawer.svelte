<script lang="ts">
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
</script>

<Chamber id="drawer" {moving} dark={journal.night ? 0.6 : 0}>
	{#if !journal.did('key')}
		<Thing item="key" at={[47, 46, 18]} turn={64} light={1.15} />
		<Spot at={[47, 46, 24, 40]} {journal} does="key" label={t('item.key')} />
	{/if}
</Chamber>
