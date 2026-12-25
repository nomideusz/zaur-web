<script lang="ts">
	// A table with a paler patch on it, the size of a sheet of paper. Here the letter is put
	// together again: a piece is pushed with a finger or the arrow keys, and a tap turns it.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import Flame from './Flame.svelte';
	import type { Play } from './journal.svelte';
	import { centres, fits, outline, pieces, strewn, type Lying } from './letter';
	import Sheet from './Sheet.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	let lamp = $state(false);
	const joined = $derived(journal.did('join'));
	let lying = $state(strewn.map((one) => ({ ...one })));
	/** The one touched last lies on top. */
	let order = $state([0, 1, 2, 3]);
	let held: { id: number; i: number; x: number; y: number; from: Lying; far: boolean } | undefined;
	let done: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(done));
	const home = ({ x, y, turn }: Lying) => !x && !y && turn % 360 === 0;

	function settle(i: number) {
		if (!fits(lying[i]!)) return;
		lying[i]!.x = lying[i]!.y = 0;
		sound.click();
		if (!lying.every(home) || journal.scraps.length < 4) return;
		done = setTimeout(() => {
			if (!journal.do('join')) return;
			sound.tune(9, true);
			lamp = true;
			journal.held = 'letter';
		}, moving ? 700 : 0);
	}
	function lift(i: number) {
		order = [...order.filter((n) => n !== i), i];
	}
	function turn(i: number) {
		if (home(lying[i]!)) return;
		lying[i]!.turn += 90;
		sound.tick();
		settle(i);
	}
	function start(event: PointerEvent, i: number) {
		if (held || event.button !== 0 || home(lying[i]!)) return;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		held = { id: event.pointerId, i, x: event.clientX, y: event.clientY, from: { ...lying[i]! }, far: false };
		lift(i);
	}
	function move(event: PointerEvent) {
		if (held?.id !== event.pointerId) return;
		const { offsetWidth: w, offsetHeight: h } = (event.currentTarget as HTMLElement).closest<HTMLElement>('.leaf')!;
		const [x, y] = [event.clientX - held.x, event.clientY - held.y];
		held.far ||= Math.hypot(x, y) > 5;
		if (!held.far) return;
		// It stays on the table.
		lying[held.i]!.x = Math.min(95, Math.max(-95, held.from.x + (x / w) * 100));
		lying[held.i]!.y = Math.min(80, Math.max(-75, held.from.y + (y / h) * 100));
	}
	function drop(event: PointerEvent) {
		if (held?.id !== event.pointerId) return;
		const { i, far } = held;
		held = undefined;
		if (!far) return turn(i);
		sound.slide();
		settle(i);
	}
	function keys(event: KeyboardEvent, i: number) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			return turn(i);
		}
		const way = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key];
		if (!way || home(lying[i]!)) return;
		event.preventDefault();
		lying[i]!.x += way[0]!;
		lying[i]!.y += way[1]!;
		settle(i);
	}
</script>

<Chamber
	id="tower"
	{moving}
	dark={(journal.night ? 0.2 : 0) + (lamp ? 0 : 0.42)}
	lamps={[
		{ at: [50, 46, 44, 62], on: lamp ? 0.5 : 0, flicker: true },
		{ at: [6, 74, 14, 26], on: 0.5, flicker: true }
	]}
>
	{#if lamp}<Thing at={[49.9, 30.4, 1.5]} tall={2.7}><Flame {moving} /></Thing>{/if}
	<Spot at={[50, 32, 9, 34]} {journal} label={t('object.lamp')} glint={!lamp} press={() => ((lamp = !lamp), sound.lamp())} />

	{#if !joined}
		<Thing at={[49.4, 69, 25]} tall={1 / 1.5}>
			<div class={['leaf', { lamp }]}>
				<div class="patch"></div>
				{#each journal.scraps as i (i)}
					{const { x, y, turn: angle } = $derived(lying[i]!)}
					<div class="piece" style:z-index={order.indexOf(i)} style:transform="translate({x}%, {y}%) rotate({angle}deg)" style:transform-origin="{centres[i]![0]}% {centres[i]![1]}%">
						<button
							type="button"
							style:clip-path={outline(pieces[i]!)}
							class={{ home: home(lying[i]!), wanted: journal.hint === 'join' && !home(lying[i]!) }}
							aria-label={t('object.piece', { n: String(i + 1) })}
							onpointerdown={(e) => start(e, i)}
							onpointermove={move}
							onpointerup={drop}
							onpointercancel={drop}
							onkeydown={(e) => keys(e, i)}
							onfocus={() => lift(i)}
						><Sheet /></button>
					</div>
				{/each}
			</div>
		</Thing>
	{/if}
</Chamber>

<style>
	.leaf,
	.patch,
	.piece {
		position: absolute;
		inset: 0;
	}
	/* Where a sheet has lain for years, the wood is paler. */
	.patch {
		background: #ffd59a24;
		box-shadow: 0 0 6px 3px #ffd59a1c;
	}
	.piece {
		pointer-events: none;
		filter: brightness(0.55) drop-shadow(0 0 0.6px #fff6dc) drop-shadow(0 2px 3px #0009);
		transition: filter 0.8s;
	}
	.lamp .piece {
		filter: brightness(0.94) drop-shadow(0 0 0.6px #fff6dc) drop-shadow(0 2px 3px #0009);
	}
	.piece:has(:focus-visible),
	.piece:has(.wanted) {
		filter: brightness(1.05) drop-shadow(0 0 2px #ffd483) drop-shadow(0 0 3px #ffd483);
	}
	button {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: grab;
		touch-action: none;
	}
	button:focus-visible {
		outline: none;
		box-shadow: none;
	}
	button:active {
		cursor: grabbing;
	}
	.home {
		cursor: default;
	}
</style>
