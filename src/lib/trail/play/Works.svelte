<script lang="ts">
	// The clock from the inside: a cog is missing, it has to be wound, and then set.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import Dial from './Dial.svelte';
	import { arrows, grip } from './hands';
	import { image } from './items';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';
	import { hour } from './time';

	let { moving, journal }: Play = $props();
	const running = $derived(journal.did('wind'));
	/** The crank is on the square, and has been turned so far. */
	let placed = $state(false);
	let wound = $state(0);
	/** How far the works have gone, in degrees of the big wheel. */
	let gone = $state(0);
	let ticked = 0;
	// It stopped at a quarter to five, whenever that was.
	let shown = $state(285);
	const minutes = $derived(journal.did('time') ? hour : shown);
	let square = $state<ReturnType<typeof Spot>>();

	function beat(dt: number) {
		if (!running) return;
		// A clock goes in steps.
		ticked += dt;
		if (ticked < 0.5) return;
		ticked = 0;
		gone += 3;
		sound.tick();
	}
	function wind(by: number) {
		if (by <= 0 || !placed) return;
		if (Math.floor((wound + by) / 40) > Math.floor(wound / 40)) sound.tick();
		wound += by;
		gone += by / 9;
		if (wound >= 720 && journal.do('wind')) sound.bell(1);
	}
	const crank = grip({
		move: (_, __, turn) => wind(turn),
		tap: () => {
			if (placed) return wind(180);
			if (journal.pocket.includes('crank')) {
				placed = true;
				sound.click();
			} else square?.ask('crank');
		}
	});
	function set(by: number) {
		shown = (((shown + by) % 720) + 720) % 720;
	}
	function settle() {
		shown = (Math.round(shown / 15) * 15) % 720;
		if (shown !== hour) return sound.click();
		journal.do('time');
		journal.moonlit = true;
		sound.bell(3);
	}
	const hands = grip({
		move: (_, __, turn) => set(turn),
		end: (_, dragged) => dragged && settle(),
		tap: () => (set(60), settle())
	});
	/** The frame, the plate and the dial, as they were painted: what turns, turns behind them. */
	const front = {
		boards: [[33, 11.6, 73, 16.4], [72.5, 0, 75.9, 90], [48.7, 0, 52, 32.8], [30, 76.4, 80, 90], [45.6, 60, 55.7, 77], [61.6, 50, 62.9, 68.5], [41.5, 26, 57, 36], [61, 20, 62.9, 38]] as [number, number, number, number][],
		rounds: [[62.2, 46.6, 5.75], [30.75, 44, 13.9]] as [number, number, number][]
	};
	const said = $derived(`${Math.floor(minutes / 60) || 12}:${String(Math.round(minutes % 60)).padStart(2, '0')}`);
</script>

<Chamber
	id="works"
	{moving}
	{beat}
	dark={journal.night ? 0.8 : 0}
	lamps={[{ at: [62.2, 46.7, 26, 46], on: journal.night ? 0.8 : 0 }]}
	wheels={[
		{ at: [30.75, 44, 13.9], turn: gone },
		{ at: [73.2, 45.8, 8.1], turn: -gone * 1.7, spokes: 6 },
		{ at: [40.3, 70.1, 5.75], turn: -gone * 2.4, spokes: 4 },
		{ at: [62.8, 70.1, 6.2], turn: gone * 2.2, spokes: 4 },
		{ at: [50.3, 17.3, 6.85], turn: -gone * 2, spokes: 6 }
	]}
	{front}
>
	{#if journal.did('fit')}
		<Thing src={image('cog', true)} at={[50.3, 46.5, 14]} turn={-gone * 2.1} light={0.9} />
	{:else}
		<Spot at={[50.2, 46, 14, 25]} {journal} does="fit" label={t('object.shaft')} />
	{/if}

	{#if running || placed}
		<Thing src={image('crank', true)} at={[50.5, 68.4, 18]} turn={wound + 170} />
	{/if}
	{#if journal.did('fit') && !running}
		<Spot bind:this={square} at={[50.5, 68.4, 20, 36]} {journal} does="wind" label={t('object.winder')} hold={crank} class="turns" onkeydown={(e) => arrows(e, (d) => wind(d * 90))} />
	{/if}

	<Thing at={[62.2, 46.7, 9.2]}><Dial {minutes} /></Thing>
	{#if running && !journal.did('time')}
		<Spot at={[62.2, 46.7, 13, 24]} {journal} does="time" label="{t('object.dial')} {said}" hold={hands} class="turns" onkeydown={(e) => arrows(e, (d) => (set(d * 15), settle()))} />
	{:else}
		<Spot at={[62.2, 46.7, 11, 20]} {journal} glint={false} label="{t('object.dial')} {said}" press={() => (running ? sound.bell(1) : sound.refuse())} />
	{/if}
	{#if journal.did('sit')}
		<Spot at={[64.5, 25, 12, 14]} {journal} label={t('object.lever')} press={() => ((journal.day = !journal.day), sound.click())} />
	{/if}
	<Spot at={[89, 48, 16, 88]} {journal} to="roof" label={t('door.roof')} />
</Chamber>

<style>
	:global(.turns) {
		cursor: grab !important;
		border-radius: 50%;
	}
	:global(.turns:active) {
		cursor: grabbing !important;
	}
</style>
