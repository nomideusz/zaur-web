<script lang="ts">
	// What somebody has with them: the pocket down the side, and Zaur in the corner, who
	// knows where to go next but only says so when he is asked.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import Icon from '#lib/site/Icon.svelte';
	import { poses } from '../frames';
	import { negative } from '../rooms';
	import Sprite from '../Sprite.svelte';
	import { image } from './items';
	import type { Journal } from './journal.svelte';
	import { ahead, nextIn, route, step, type Item } from './quest';

	let { id, journal, moving, look }: { id: string; journal: Journal; moving: boolean; look: (item: Item) => void } = $props();
	let said = $state(false);
	let blink = $state(false);
	let hops = $state(0);
	let quiet: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(quiet));
	const coming = $derived(nextIn(journal.done, id));
	/** The room to go to from here: one further in, or the first one of the way, after going back. */
	const way = $derived.by(() => {
		if (!coming) return;
		const rooms = route(coming.room);
		const room = ahead(id, coming.room, journal.front);
		return { back: !rooms.includes(id), here: rooms.at(-1) === id, room, name: room === 'contact' ? 'bench' : room === 'stairs' && (journal.front || !route(id).includes('zaur')) ? 'front' : room };
	});
	const thing = $derived(coming && (coming.needs ?? coming.gives));

	function ask() {
		hops++;
		said = true;
		clearTimeout(quiet);
		quiet = setTimeout(() => (said = false), 6000);
		if (!coming || !way) return;
		journal.hint = coming.id;
		const what = thing ? t('item.' + thing) : '';
		journal.heard = '';
		// On a narrow screen the place may lie beside it.
		setTimeout(() => document.querySelector('.room .called')?.scrollIntoView({ behavior: moving ? 'smooth' : 'instant', block: 'nearest', inline: 'center' }), 60);
		requestAnimationFrame(() => (journal.heard = [way.here ? t('hint.here') : `${way.back ? t('trail.close') + '. ' : ''}${t('door.' + way.name)}`, what].filter(Boolean).join('. ') + '.'));
	}
	$effect(() => {
		if (!moving) return;
		const lids = setInterval(() => {
			blink = true;
			setTimeout(() => (blink = false), 150);
		}, 3700);
		return () => clearInterval(lids);
	});
</script>

<div class="pocket">
	{#each journal.pocket as item (item)}
		<button type="button" class="held" aria-label={t('item.' + item)} title={t('item.' + item)} onclick={() => look(item)}>
			{#if item === 'scrap'}
				{#each journal.scraps as n, i (n)}<img class="scrap" style:rotate="{[-14, 78, 190, 262][n]}deg" style:translate="{[-14, 12, 14, -10][i]}% {[-16, -12, 16, 20][i]}%" src={image(item)} alt="" />{/each}
			{:else}<img src={image(item)} alt="" />{/if}
		</button>
	{/each}
</div>
<div class="zaur">
	{#if said && coming && way}
		<div class="bubble" aria-hidden="true">
			{#if !way.here}
				{#if way.back}<Icon name="back" />{/if}
				<img class="where" src={negative(way.room)} alt="" />
			{/if}
			{#if thing}<img class={['what', { found: coming.needs }]} src={image(thing)} alt="" />{:else if way.here}<span class="here"></span>{/if}
		</div>
	{/if}
	<button type="button" aria-label={t('hint.ask')} onclick={ask}>
		{#key hops}<span class={{ hop: hops }}><Sprite pose={said ? poses.look_up : blink ? poses.blink : poses.idle} /></span>{/key}
	</button>
</div>

<style>
	button {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	.pocket {
		position: absolute;
		z-index: 2;
		top: max(5.2rem, env(safe-area-inset-top));
		right: max(0.9rem, env(safe-area-inset-right));
		display: flex;
		flex-flow: column wrap-reverse;
		gap: 0.5rem;
		max-height: calc(100dvh - 12rem);
	}
	.held {
		display: grid;
		place-items: center;
		width: clamp(48px, 8.4dvh, 66px);
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 25%, #1b5153e0, #061c1ee8 75%);
		box-shadow: 0 0.2rem 0.8rem #0008;
		transition: scale 0.25s;
		animation: got 0.6s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.held:is(:hover, :focus-visible) {
		scale: 1.1;
	}
	.held img {
		width: 74%;
	}
	.held .scrap {
		grid-area: 1 / 1;
		width: 54%;
		filter: drop-shadow(0 1px 2px #0009);
	}
	@keyframes got {
		from {
			opacity: 0;
			transform: translateX(-24vw) scale(2.2);
		}
	}
	.zaur {
		position: absolute;
		z-index: 2;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(0.6rem, env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.zaur button {
		width: clamp(52px, 9dvh, 84px);
	}
	.zaur button span {
		display: block;
		filter: drop-shadow(0 0.2rem 0.3rem #0009);
	}
	.zaur button:focus-visible,
	.held:focus-visible {
		outline: 2px solid var(--cream);
		outline-offset: 3px;
	}
	.hop {
		animation: hop 0.42s ease-out;
	}
	@keyframes hop {
		45% {
			transform: translateY(-34%);
		}
	}
	.bubble {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.55rem 0.8rem;
		border-radius: 1.1rem;
		background: var(--cream);
		color: var(--forest);
		font-size: 1.4rem;
		animation: got-word 0.35s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.bubble::after {
		content: '';
		position: absolute;
		left: calc(100% - 1px);
		top: 50%;
		translate: 0 -50%;
		border: 0.45rem solid transparent;
		border-left-color: var(--cream);
	}
	@keyframes got-word {
		from {
			opacity: 0;
			transform: translateX(0.8rem) scale(0.9);
		}
	}
	.where {
		width: 4.6rem;
		height: 3.4rem;
		object-fit: cover;
		border-radius: 0.6rem;
	}
	.what {
		width: 3.2rem;
		filter: drop-shadow(0 1px 2px #0006);
	}
	/* What it is, is not said before it has been found. */
	.what:not(.found) {
		filter: brightness(0) opacity(0.5);
	}
	.here {
		width: 1.1rem;
		aspect-ratio: 1;
		margin: 0.6rem;
		border-radius: 50%;
		background: #f0a92e;
		box-shadow: 0 0 0.9rem #f0a92e;
	}
	:global(.room:not(.moving)) :is(.held, .bubble, .hop) {
		animation: none;
	}
	@media (max-height: 520px) {
		.pocket {
			top: 4.6rem;
			max-height: calc(100dvh - 9rem);
		}
		.held {
			width: 44px;
		}
	}
</style>
