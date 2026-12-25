<script lang="ts">
	// Two cups, and only one of them still warm. When the kettle boils, the window shows what
	// a finger has drawn on it: where to look on the wireless.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import { turnTo } from './hands';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import { heart, stations } from './stations';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	let boiling = $state(false);
	let quiet: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(quiet));
	function boil() {
		boiling = true;
		sound.steam();
		clearTimeout(quiet);
		quiet = setTimeout(() => (boiling = false), 4200);
		setTimeout(() => turnTo('fogged', moving), 1100);
		journal.heard = t('object.fogged');
	}
</script>

<Chamber
	id="kitchen"
	{moving}
	dark={journal.night ? 0.45 : 0.08}
	lamps={[
		{ at: [49, 20, 34, 50], on: 0.35 },
		{ at: [93, 78, 12, 20], on: 0.5, flicker: true }
	]}
>
	<Thing at={[40.5, 50.4, 16]} tall={0.84}>
		<svg class={['drawn', { there: journal.did('steam'), fresh: boiling }]} viewBox="0 0 160 134" aria-hidden="true">
			<path d="M8 104c40-3 100 2 144-2M31 92v22M80 78v40M129 92v22" />
			<g transform="translate(9 40) scale(1.8)"><path d={stations[5]!.mark} /></g>
			<g transform="translate(57 26) scale(1.95)"><path d={heart} /></g>
			<g transform="translate(108 40) scale(1.75)"><path d={stations[6]!.mark} /></g>
			<path class="drip" d="M80 118v11M31 114v7M97 70v12" />
		</svg>
	</Thing>
	{#if journal.did('steam')}<Spot at={[40.5, 50.4, 17, 28]} {journal} glint={false} label={t('object.fogged')} class="fogged" />{/if}

	<Spot at={[89.2, 51, 13, 24]} {journal} does="steam" glint={!journal.did('steam')} label={t('object.kettle')} press={boil} />
	{#if boiling && moving}
		<Thing at={[79, 36, 12]} tall={1.5}><div class="steam">{#each Array(7) as _, i (i)}<i style:animation-delay="{i * 0.32}s"></i>{/each}</div></Thing>
	{/if}

	<Spot at={[30, 85.5, 9, 15]} {journal} glint={false} label={t('object.warm')} press={() => sound.star(2)} />
	{#if !journal.did('cup')}
		<Thing item="scrap" at={[63.2, 89.6, 6.6]} tall={0.42} turn={5} flat light={journal.night ? 0.6 : 0.85} />
		<Spot at={[66.4, 86.5, 14, 18]} {journal} does="cup" label={t('object.cup')} />
	{/if}
</Chamber>

<style>
	svg {
		display: block;
		width: 100%;
		fill: none;
		stroke: #0c2228;
		stroke-width: 5.2;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0;
		filter: drop-shadow(0.5px 0.8px 0 #d9ecec70) blur(0.35px);
	}
	g {
		stroke-width: 2.5;
	}
	.drip {
		stroke-width: 2;
	}
	.there {
		opacity: 0.66;
		transition: opacity 2.6s 0.9s;
	}
	.steam i {
		position: absolute;
		right: 18%;
		bottom: 0;
		width: 34%;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(closest-side, #e9f1ea80, transparent);
		opacity: 0;
		animation: puff 2.3s ease-out;
	}
	@keyframes puff {
		0% { opacity: 0; transform: scale(0.3); }
		18% { opacity: 0.9; }
		100% { opacity: 0; transform: translate(-330%, -320%) scale(4.6); }
	}
</style>
