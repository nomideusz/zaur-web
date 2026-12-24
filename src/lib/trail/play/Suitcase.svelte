<script lang="ts">
	import { goto } from '$app/navigation';
	import { t } from '#lib/i18n';
	import { negative } from '../rooms';
	import { focus, type Play } from './journal.svelte';
	import Card from './Card.svelte';

	let { journal }: Play = $props();
	let reading = $state(false);
	const photos = $derived(journal.found);
	function visit(id: string) {
		if (id === 'zaur' && journal.postcard) reading = true;
		else goto(location.href, { shallow: true, state: { room: id } });
	}
</script>

<div class={['case', { few: photos.length < 5 }]} inert={reading}>
	{#each photos as id, i (id)}
		<button class={['keepsake', { letter: id === 'zaur' && journal.postcard }]} style:--tilt="{[-9,6,-3,10,6,-7,4,-5][i % 8]}deg"
			style:animation-delay="{i * 65}ms" type="button" aria-label={id === 'zaur' && journal.postcard ? t('object.card') : t('door.' + id)}
			onclick={() => visit(id)} {@attach !reading && i === 0 ? focus : undefined}>
			{#if id === 'zaur' && journal.postcard}
				<Card ink={journal.postcard} />
			{:else}
				<img src={negative(id === 'kruk' && journal.moonlit ? 'night' : id === 'szkolyjogi' && journal.twilight ? 'dusk' : id)} alt="" />
			{/if}
		</button>
	{/each}
</div>
{#if reading}
	<button type="button" class="read" onclick={() => reading = false} aria-label={t('trail.close')} {@attach focus}>
		<Card ink={journal.postcard} />
	</button>
{/if}

<style>
	/* On a narrow screen turn the open suitcase upright, keeping its contents upright too. */
	:global(.contact .negative) { width: 100vw; height: 100dvh; }
	:global(.contact .still) { object-fit: fill; }
	:global(.contact .negative)::before, :global(.contact .negative)::after { display: none; }
	.case {
		position: absolute; inset: 13% 13% 19%; display: grid; grid-template-columns: repeat(4, 1fr);
		align-content: center; justify-items: center; align-items: center; row-gap: 4dvh;
	}
	.few { display: flex; flex-wrap: wrap; justify-content: center; }
	.case .keepsake {
		width: min(16vw, 33dvh);
		display: block; padding: 1vmin 1vmin 2.5vmin; background: #f9e4be;
		rotate: var(--tilt); box-shadow: .25rem .4rem .9rem #0d090689;
		transition: scale .26s var(--cut), rotate .26s; animation: unpack .5s var(--cut) backwards;
	}
	.few .keepsake { width: min(25vw, 32dvh); }
	.case .letter { padding: 0; }
	.keepsake img { display: block; width: 100%; height: auto; filter: sepia(.17); }
	.keepsake:is(:hover, :focus-visible) { z-index: 1; scale: 1.12; rotate: 0deg; }
	.read {
		position: absolute; top: 50%; left: 50%; translate: -50% -50%; width: min(86vw, 94dvh);
		box-shadow: 0 0 0 110vmax #081d1dbd; animation: unpack .3s var(--cut);
	}
	@keyframes unpack { from { opacity: 0; transform: translateY(3rem) rotate(8deg); } }
	@media (orientation: portrait) {
		:global(.contact .still) {
			width: 100dvh; height: 100vw; top: 50%; left: 50%; translate: -50% -50%; transform: rotate(90deg);
		}
		.case { grid-template-columns: repeat(2, 1fr); row-gap: 2dvh; }
		.case .keepsake { width: min(34vw, 20dvh); }
	}
</style>
