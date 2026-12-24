<script lang="ts">
	// Where the raven keeps what shines. It does not give any of it away, but it trades.
	import { t } from '#lib/i18n';
	import raven from '../props/perched.webp';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import { caw } from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	let calls = $state(0);
	const traded = $derived(journal.did('trade'));
	function call() {
		calls++;
		caw();
	}
</script>

<Chamber
	id="roof"
	{moving}
	dark={journal.night ? 0.95 : 0}
	drift={[0, 42, 0.12, journal.night ? 0 : 0.7]}
	bird={{ at: [34, 29.5], size: 19, eye: traded ? [54, 80] : undefined, calls }}
>
	{#snippet plain()}<Thing src={raven} at={[33, 19, 19]} tall={0.97} light={journal.night ? 0.4 : 1} />{/snippet}
	{#if traded}
		<Thing item="mirror" at={[54, 82, 13]} turn={78} light={journal.night ? 0.5 : 1} />
	{:else}
		<Thing item="cog" at={[53.5, 82.5, 13]} tall={0.55} flat light={1.2} />
	{/if}
	<Spot at={[53.5, 83, 17, 26]} {journal} does={traded ? undefined : 'trade'} glint={!traded} label={traded ? t('object.raven') : t('object.hoard')} press={call} without={call} />
	<Spot at={[33, 18, 20, 32]} {journal} does={traded ? undefined : 'trade'} glint={false} label={t('object.raven')} press={call} without={call} />
</Chamber>
