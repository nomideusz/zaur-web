<script lang="ts">
	// Work for clients, then what is not finished yet, then small things of my own.
	import { onMount, tick } from 'svelte';
	import { catalog } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import { held } from '#lib/site/held.svelte';
	import Sites from '#lib/site/Sites.svelte';
	import Study from '#lib/site/Study.svelte';
	import { scenes } from '#lib/trail/scenes';
	import Vista from '#lib/trail/Vista.svelte';

	let { data } = $props();

	const { clients, side, wip, pkgs } = catalog();

	onMount(async () => {
		if (location.hash !== '#shapes') return;
		held.on = true;
		await tick();
		document.querySelector('.geometrize')?.scrollIntoView({ block: 'center' });
	});
</script>

<Head path="/clients" title="{t('clients.heading')} · Bartosz Dymet" description={t('clients.lede')} />

<main id="main">
	<section id="clients" aria-labelledby="clients-h">
		<Vista scene={scenes.clients}>
			<h1 id="clients-h">{t('clients.heading')}</h1>
			<p>{t('clients.lede')}</p>
		</Vista>
		<div class="part list"><Sites level="h2" cards={clients} total={pkgs.length} /></div>
	</section>

	<section class="part" id="wip" aria-labelledby="wip-h">
		<h2 id="wip-h">{t('wip.heading')}</h2>
		{#each wip as w (w.id)}
			<div class="study" id={w.id}><Study {w} live={data.live} total={pkgs.length} /></div>
		{/each}
	</section>

	<section class="part" id="side" aria-labelledby="side-h">
		<h2 id="side-h">{t('side.heading')}</h2>
		<p class="lede">{t('side.lede')}</p>
		<Sites cards={side} total={pkgs.length} />
	</section>
</main>

<style>
	.list {
		margin-top: clamp(3rem, 6vw, 6rem);
	}
	.part :global(.sites) {
		margin-top: 2.5rem;
	}
	.list :global(.sites) {
		margin-top: 0;
	}
	.study {
		scroll-margin-top: calc(var(--bar) - 1rem);
	}
	.study + .study {
		border-top: 1px solid var(--line);
	}
</style>
