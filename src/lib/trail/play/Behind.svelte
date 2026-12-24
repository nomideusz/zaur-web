<script lang="ts">
	// The back of the television: six valves, one empty socket, and what grows in there.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';
	import { alight, start, touch } from './valves';

	let { moving, journal }: Play = $props();
	const at = [16.6, 27.4, 38.6, 49.9, 60.7, 71.7, 82.4];
	const whole = $derived(journal.did('socket'));
	const done = $derived(journal.did('glow'));
	let row = $state.raw(start);
	const on = (i: number) => (done ? true : whole && row[i]!);

	function press(i: number) {
		if (!whole) return sound.refuse();
		if (done) return sound.star(i);
		row = touch(row, i);
		sound.lamp();
		if (alight(row)) journal.do('glow');
	}
</script>

<Chamber
	id="behind"
	{moving}
	dark={journal.night ? (done ? 0.35 : 0.72) : 0}
	lamps={at.map((x, i) => ({ at: [x, 52, 6.6, 25], ink: [1, 0.62, 0.26], on: on(i) ? 1 : 0, flicker: true }))}
	gone={[
		{ at: [92.3, 58.5, 5.2, 8.6], from: [-1.5, -20], on: journal.did('poppy') ? 1 : 0 },
		// The one that was missing is the same make as its neighbour.
		{ at: [49.9, 51.5, 5.7, 25], from: [-11.3, 0], on: whole ? 1 : 0 }
	]}
>
	{#if !whole}
		<Spot at={[49.9, 70, 9, 18]} {journal} does="socket" label={t('object.socket')} glint={journal.night} />
	{/if}
	{#each at as x, i (i)}
		{#if i !== 3 || whole}
			<Spot at={[x, 55, 9.4, 50]} {journal} glint={false} label={t('object.valve', { n: String(i + 1) })} pressed={on(i)} press={() => press(i)} />
		{/if}
	{/each}
	{#if !done}
		<Thing item="reel" at={[50.5, 89, 9]} tall={0.6} flat light={0.55} />
	{/if}
	{#if !journal.did('poppy')}
		<Spot at={[92.3, 58.5, 11, 20]} {journal} does="poppy" label={t('item.poppy')} />
	{/if}
</Chamber>
