<script lang="ts">
	// The organ behind the marquee, and the one who has his hand on the wheel.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import { figure } from './figure';
	import { arrows, grip } from './hands';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	const free = $derived(journal.did('knight'));
	const played = $derived(journal.did('tune'));
	/** The card is in the slot, and has gone so far: the whole of it takes two turns. */
	let placed = $state(false);
	let turned = $state(0);
	const loaded = $derived(placed || played);
	const long = 720;
	/** His hand lies on the wheel, which turns under it. */
	const hand = { boards: [], rounds: [[70.6, 44, 3.4]] as [number, number, number][] };
	let slot = $state<ReturnType<typeof Spot>>();
	let knight = $state<ReturnType<typeof Spot>>();
	/** Which pipe sounds is how high the star stands. */
	const scale = [523, 440, 392, 330, 294, 262, 220, 196];
	const tune = figure.map(([x, y], i) => ({ i, x, pitch: scale[Math.min(7, Math.floor(y / 11.5))]! })).sort((a, b) => a.x - b.x);
	let heard = $state(-1);

	function turn(by: number) {
		if (!free) return;
		if (!loaded || by <= 0) return void (turned += loaded ? 0 : by * 0.3);
		const before = turned % long;
		turned += by;
		const now = before + by;
		for (const [k, { x, pitch }] of tune.entries()) {
			const at = (x / 100) * long;
			if (before < at && now >= at) {
				heard = k;
				sound.pipe(pitch, 1.1, 0);
				sound.pipe(pitch / 2, 1.1, 0);
			}
		}
		if (now >= long && !played) journal.do('tune');
	}
	const wheel = grip({
		move: (_, __, d) => turn(Math.max(0, d)),
		tap: () => {
			if (!free) return knight?.tap();
			if (!loaded) {
				sound.click();
				return slot?.ask('card');
			}
			roll();
		}
	});
	/** One push: the wheel goes a quarter round by itself. */
	function roll() {
		if (!moving) return turn(90);
		let left = 90;
		const go = () => {
			const by = Math.min(left, 5);
			turn(by);
			if ((left -= by) > 0) requestAnimationFrame(go);
		};
		requestAnimationFrame(go);
	}
	function insert() {
		if (loaded) return;
		if (!journal.pocket.includes('card')) return slot?.ask('card');
		placed = true;
		turned = 0;
		sound.slide();
	}
	const bulbs: [number, number, [number, number, number]][] = [[18.6, 10, [1, 0.5, 0.36]], [30.6, 12.5, [0.4, 0.9, 0.85]], [43.4, 9, [0.6, 0.9, 0.5]], [54.4, 7.5, [1, 0.42, 0.34]], [68.4, 13, [1, 0.8, 0.4]], [79.6, 13, [0.4, 0.9, 0.85]]];
</script>

<Chamber
	id="backstage"
	{moving}
	dark={journal.night && !played ? 0.32 : 0}
	lamps={[
		{ at: [24.3, 60, 30, 46], on: journal.night ? 0.5 : 0, flicker: true },
		{ at: [49, 42, 22, 34], on: heard >= 0 ? 0.35 : 0 },
		...bulbs.map(([x, y, ink], i) => ({ at: [x, y, 7, 13] as [number, number, number, number], ink, on: played || (heard >= 0 && heard % 6 === i) ? 1 : 0 }))
	]}
	wheels={[{ at: [69.4, 56.6, 5.75], turn: turned, spokes: free ? 0 : 8 }]}
	front={hand}
>
	{#if loaded}
		<div class="card" aria-hidden="true"><i style:translate="{-Math.min(1, (turned % long) / long + (played && !placed ? 1 : 0)) * 62}% 0"></i></div>
	{/if}
	{#if free}
		<Thing item="poppy" at={[84.6, 60, 7]} turn={-18} light={journal.night && !played ? 0.8 : 1} />
	{/if}
	<Spot bind:this={knight} at={[84, 56, 17, 62]} {journal} does="knight" glint={!free} label={t('object.knight')} press={sound.click} />
	<Spot bind:this={slot} at={[49, 59.5, 25, 13]} {journal} glint={free && !loaded} label={t('object.slot')} press={insert} called={journal.hint === 'tune' && !loaded} />
	<Spot at={[69.4, 57, 13, 30]} {journal} glint={loaded && !played} label={t('object.wheel')} hold={wheel} class="turns" called={journal.hint === 'tune' && loaded} onkeydown={(e) => arrows(e, (d) => d > 0 && turn(45))} />
</Chamber>

<style>
	/* The card shows in the slot, and goes through it as the wheel turns. */
	.card {
		position: absolute;
		left: 38.2%;
		top: 57%;
		width: 21.6%;
		height: 4.6%;
		overflow: hidden;
		transform: translate(calc(var(--lx, 0px) * 0.1), calc(var(--ly, 0px) * 0.1));
		box-shadow: inset 0 0.3em 0.5em #0009;
	}
	.card i {
		position: absolute;
		inset: 8% -62% 0 0;
		background:
			linear-gradient(90deg, transparent 62%, #1a0d07 62%) 0 22% / 9.1% 11% repeat-x,
			linear-gradient(90deg, transparent 71%, #1a0d07 71%) 0 46% / 5.3% 11% repeat-x,
			linear-gradient(90deg, transparent 54%, #1a0d07 54% 82%, transparent 82%) 0 70% / 13.7% 11% repeat-x,
			linear-gradient(90deg, transparent 78%, #1a0d07 78%) 0 92% / 7.7% 11% repeat-x,
			linear-gradient(#ead3a0, #c9a969);
	}
</style>
