<script lang="ts">
	// Inside the little workshop there is a workshop, with a little workshop in it.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import { lamp as click } from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	const lit = $derived(journal.did('lamp'));
	let off = $state(false);
	let small = $state(false);
	// The first pull lights it, and every other one after that puts it out.
	// svelte-ignore state_referenced_locally (the room is made anew for every visit)
	let pulled = journal.did('lamp');
	function toggle() {
		if (pulled) off = !off;
		pulled = true;
		click();
	}
</script>

<Chamber
	id="within"
	{moving}
	dark={lit && !off ? 0 : 0.55}
	lamps={[
		{ at: [53, 58, 44, 58], on: lit && !off ? 0.95 : 0 },
		{ at: [53, 27, 13, 9], ink: [1, 0.86, 0.6], on: lit && !off ? 1 : 0 },
		{ at: [47.4, 59.5, 6, 11], on: small ? 1 : 0, flicker: true }
	]}
>
	<Thing at={[53, 27.6, 15]} tall={0.34} near={0.78}><i class={{ on: lit && !off }}></i></Thing>
	{#if !journal.did('valve')}
		<Thing item="valve" at={[71, 84.5, 7.5]} turn={74} light={lit && !off ? 1.05 : 0.16} />
		{#if lit}<Spot at={[71, 84.5, 15, 22]} {journal} does="valve" label={t('item.valve')} />{/if}
	{/if}
	<Spot at={[52.5, 15, 27, 32]} {journal} does="lamp" glint={!lit} label={t('object.lamp')} press={toggle} />
	<Spot at={[54, 60, 24, 40]} {journal} glint={false} label={t('object.fixtar')} press={() => ((small = !small), click())} />
</Chamber>

<style>
	i {
		position: absolute;
		inset: 0;
		opacity: 0;
		background: radial-gradient(closest-side, #fff6d6, #ffd48a99 38%, transparent);
		transition: opacity 0.2s;
	}
	.on {
		opacity: 1;
	}
</style>
