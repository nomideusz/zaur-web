<script lang="ts">
	// Work for clients, then what is not finished yet, then small things of my own.
	import { onMount, tick } from 'svelte';
	import { catalog } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import { held } from '#lib/site/held.svelte';
	import Sites from '#lib/site/Sites.svelte';
	import Study from '#lib/site/Study.svelte';

	let { data } = $props();

	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const { clients, side, wip, pkgs } = catalog(data.uses);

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
		<div class="strip"><h1 id="clients-h">{t('clients.heading')} <span>· {clients.length}</span></h1></div>
		<p class="lede">{t('clients.lede')}</p>
		<Sites level="h2" cards={clients} total={pkgs.length} />
	</section>

	<section id="wip" aria-labelledby="wip-h">
		<div class="strip"><h2 id="wip-h">{t('wip.heading')} <span>· {wip.length}</span></h2></div>
		{#each wip as w (w.id)}
			<div class="study" id={w.id}><Study {w} live={data.live} total={pkgs.length} /></div>
		{/each}
	</section>

	<section class="side" id="side" aria-labelledby="side-h">
		<div class="strip"><h2 id="side-h">{t('side.heading')} <span>· {side.length}</span></h2></div>
		<p class="lede">{t('side.lede')}</p>
		<Sites cards={side} total={pkgs.length} />
	</section>
</main>

<style>
	.study + .study {
		border-top: var(--rule) solid var(--ink);
	}
	.side {
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
</style>
