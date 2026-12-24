<script lang="ts">
	import { t } from '#lib/i18n';
	import { negative } from '../rooms';
	import { focus, type Play } from './journal.svelte';
	import { grip, arrows, clamp } from './hands';
	import { onDestroy } from 'svelte';
	import Breath from './Breath.svelte';
	import { bowl } from './sound.svelte';
	import Spot from './Spot.svelte';

	let { moving, journal, discover }: Play = $props();
	let depth = $state(0);
	let held = $state(false);
	let tapped = false;
	let timer = 0;
	let strike = $state(0);
	const breathing = $derived(journal.night && journal.due('breath'));
	const sky = $derived(journal.night ? 1 : journal.twilight ? 1 - depth : depth);

	function ring() {
		bowl();
		strike++;
	}
	function begin() {
		tapped = false;
		held = true;
		ring();
		if (!moving) return;
		// Hold to let dusk gather. A short strike leaves a ring on the rim.
		const start = performance.now();
		timer = requestAnimationFrame(function tick(now) {
			depth = clamp((now - start) / 1600);
			if (depth < 1) timer = requestAnimationFrame(tick);
			else finish();
		});
	}
	function finish() {
		cancelAnimationFrame(timer);
		if (!held) return;
		held = false;
		if (depth > .5) {
			tapped = true;
			turn();
		}
		depth = 0;
	}
	function turn() {
		journal.twilight = !journal.twilight;
		discover();
		ring();
	}
	const breathe = grip({
		start: begin,
		end: finish,
		move: (at, from) => {
			if (!held) return;
			cancelAnimationFrame(timer);
			depth = clamp(Math.abs(at.y - from.y) * 1.8);
		},
		tap: () => { if (!tapped) turn(); tapped = false; }
	});
	onDestroy(() => cancelAnimationFrame(timer));
</script>

<img class={['dusk', { held }]} src={negative('dusk')} style:opacity={sky} alt="" />
{#if moving && !breathing}
	{#key strike}
		{#each [0, 1, 2] as n (n)}
			<i class={['wave', { struck: strike > 0 }]} style:animation-delay="{n * (strike ? .32 : 1.8)}s"></i>
		{/each}
		{#if strike}
			{#each Array(28) as _, i (i)}
				<b style:left="{40 + (17 * i % 21)}%" style:--drift="{Math.sin(i) * 12}vw" style:animation-delay="{(i % 7) * .09}s"></b>
			{/each}
		{/if}
	{/key}
{/if}
{#if breathing}
	<Breath {journal} done={() => (journal.do('breath'), ring())} />
{:else}
<button type="button" class="prop bowl" aria-pressed={journal.twilight} aria-label={t('object.szkolyjogi')}
	{@attach focus} {@attach breathe} onkeydown={(e) => arrows(e, (d) => { if (journal.twilight !== (d > 0)) turn(); })}></button>
{/if}
<button type="button" class="prop mallet" aria-label={t('object.strike')} onclick={ring}></button>
{#if journal.open('clouds')}<Spot at={[27.5, 47, 14, 34]} {journal} to="clouds" label={t('door.clouds')} />{/if}

<style>
	.dusk { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity 1.5s ease-in-out; }
	.held { transition: none; }
	.bowl { left: 49.3%; top: 61%; width: 28%; height: 29%; border-radius: 45%; cursor: ns-resize; }
	.mallet { left: 74%; top: 78%; width: 18%; height: 12%; rotate: 12deg; }
	.wave {
		position: absolute; left: 49.3%; top: 51%; width: 25%; height: 7%; translate: -50% -50%;
		border-radius: 100%; border: 1px solid #fff4bf; opacity: 0;
		animation: resonate 5.4s ease-out infinite;
	}
	.struck { animation: resonate 2.4s ease-out; border-width: 2px; }
	@keyframes resonate {
		0% { transform: scale(.85); opacity: 0; }
		13% { opacity: .8; }
		100% { transform: translateY(-98%) scale(2.15); opacity: 0; }
	}
	b {
		position: absolute; top: 51%; width: .9%; aspect-ratio: 1; background: var(--gold); opacity: 0;
		animation: rise 2.6s ease-out;
	}
	@keyframes rise {
		15% { opacity: 1; }
		to { transform: translate(var(--drift), calc(var(--h) * -.5)); opacity: 0; }
	}
</style>
