<script lang="ts">
	// The end of the walk. There was one seat free.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import Icon from '#lib/site/Icon.svelte';
	import { poses } from '../frames';
	import Sprite from '../Sprite.svelte';
	import Chamber from './Chamber.svelte';
	import type { Play } from './journal.svelte';
	import { bell } from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	const sat = $derived(journal.did('sit'));
	// svelte-ignore state_referenced_locally (the room is made anew for every visit)
	let settled = $state(journal.did('sit'));
	let later: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(later));
	function sit() {
		journal.remember('bench');
		bell(1);
		later = setTimeout(() => (settled = true), moving ? 2600 : 0);
	}
	function again() {
		history.back();
		setTimeout(() => journal.forget(), 400);
	}
</script>

<Chamber id="bench" {moving} drift={[55, 88, 0.4, 0.8]} lamps={[{ at: [96, 50, 60, 60], ink: [1, 0.66, 0.42], on: sat ? 0.55 : 0 }]}>
	{#if sat}
		<Thing at={[80.8, 62.6, 9.6]} near={0.7}><span class={{ hop: moving }}><Sprite pose={settled ? poses.look_up : poses.idle} /></span></Thing>
		<Thing at={[77.5, 60.7, 24.5]} tall={0.0815} near={0.7}><i></i></Thing>
	{:else}
		<Spot at={[80.5, 58, 14, 26]} {journal} does="sit" label={t('object.seat')} press={sit} />
	{/if}
	{#if settled}
		<button type="button" class="prop again" aria-label={t('object.again')} title={t('object.again')} onclick={again}><Icon name="back" /></button>
	{/if}
</Chamber>

<style>
	span {
		display: block;
		filter: sepia(0.32) brightness(0.94) saturate(1.2);
	}
	.hop {
		animation: hop 0.9s cubic-bezier(0.3, 0, 0.3, 1);
	}
	@keyframes hop {
		0% { transform: translate(-60%, 130%); }
		55% { transform: translate(-8%, -45%); }
	}
	/* The back of the bench stands before whoever sits on it. */
	i {
		position: absolute;
		inset: 0;
		background: var(--negative) calc(var(--w) * -0.6525) calc(var(--h) * -0.5895) / var(--w) var(--h);
	}
	.again {
		left: 5%;
		top: 90%;
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		background: rgb(9 30 30 / 0.76) !important;
		font-size: 1.25rem;
	}
</style>
