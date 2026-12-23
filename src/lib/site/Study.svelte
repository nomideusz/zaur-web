<script lang="ts">
	// One product in full: what it is, what I built, what is known of it, the site itself.
	// Two columns where its container is wide, a stack where it is narrow (the sheet, a phone).
	import Live from '#lib/Live.svelte';
	import { host, shot, type Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import { phoneFor } from '#lib/plates';
	import Facts from './Facts.svelte';
	import SearchCharts from './SearchCharts.svelte';
	import Still from './Still.svelte';

	let { w, live, total }: { w: Work; live: string[]; total: number } = $props();

	const title = $derived(w.site ?? host(w.href));
	const view = $derived(w.view ?? w.href);
	const demos = $derived(w.demos ?? []);
</script>

<article>
	<div class="case">
		<!-- The words come first, so whoever skims meets what I built before the site's own words. -->
		<div class="body">
			<h3 id="built-{w.id}"><a href={w.href}>{title}</a></h3>
			{#if host(w.href) !== title}<p class="meta">{host(w.href)}</p>{/if}
			<p class="what">{w.what}</p>
			{#if w.built}
				<h4>{t('work.built')}</h4>
				<ul class="built">
					{#each w.built as b, i (i)}<li>{b}</li>{/each}
				</ul>
			{/if}
			<p class="go">
				<a href={w.href}>{t('work.open', { host: host(w.href) })}</a>
				{#if w.also}<a href={w.also}>{t('work.open', { host: host(w.also) })}</a>{/if}
				{#if w.source}<a href={w.source}>{t('work.source')}</a>{/if}
			</p>
			<Facts specs={w.proof ?? []} uses={w.uses} {total} />
			{#if w.id === 'szkolyjogi'}<SearchCharts id={w.id} />{/if}
		</div>
		<div class="media">
			{#if demos.length}
				{#each demos as d (d.href)}
					<figure class="demo">
						{#if live.includes(d.href)}
							<Live href={d.href} name={d.name} label={d.label} shot={shot(d.id)} phone={phoneFor(d.id)} />
						{:else}
							<a class="window" href={d.href} aria-label={d.name}><Still src={shot(d.id)!} top /></a>
						{/if}
						<figcaption>{d.note}</figcaption>
					</figure>
				{/each}
			{:else if shot(w.id) && live.includes(view)}
				<Live href={view} name={w.name} shot={shot(w.id)} phone={phoneFor(w.id)} />
			{:else if shot(w.id)}
				<a class="window" href={w.href} tabindex="-1" aria-hidden="true"><Still src={shot(w.id)!} top /></a>
			{:else if w.parts}
				<ul class="parts">
					{#each w.parts as [n, h], i (i)}<li><b>{n}</b><span>{h}</span></li>{/each}
				</ul>
			{/if}
		</div>
	</div>
	{#if w.panels}
		<section class="panels" aria-labelledby="panel-{w.id}">
			<header>
				<h4 id="panel-{w.id}">{t('work.panel')}</h4>
				<p>{t('work.panelNote')}</p>
			</header>
			{#each w.panels as p, i (p.src)}
				<figure>
					<a href={p.src} aria-label={p.name}><img src={p.src} alt="" width={i ? 1440 : 1920} height={i ? 900 : 1600} loading="lazy" decoding="async" /></a>
					<figcaption><b>{p.name}</b>{#if p.note} {p.note}{/if}</figcaption>
				</figure>
			{/each}
		</section>
	{/if}
</article>

<style>
	article {
		--gap: 1rem;
		container-type: inline-size;
	}
	.body > :global(*) {
		margin-inline: var(--gap);
	}
	.media {
		display: flex;
		flex-direction: column;
		border-block: var(--rule) solid var(--ink);
		background: var(--paper);
	}
	h3 {
		margin-top: 1.25rem;
		font-weight: 800;
		font-size: max(2rem, 3.6vw);
		line-height: 1.1;
		letter-spacing: -0.035em;
	}
	h3 a {
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.meta {
		margin-top: 0.3rem;
		font-size: 0.875rem;
	}
	.what {
		max-width: 60ch;
		margin-top: 0.75rem;
		font-size: max(1.0625rem, 1.1vw);
	}
	h4 {
		margin-block: 1.25rem 0.4rem;
		font-weight: 700;
		font-size: 0.875rem;
	}
	.built {
		max-width: 66ch;
		padding-left: 1.1em;
		list-style: square;
	}
	.built li + li {
		margin-top: 0.35rem;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		margin-top: 1.1rem;
		font-weight: 700;
	}
	.go a {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}
	.body > :global(dl) {
		margin-block: 1rem 1.5rem;
	}
	.media > :global(.live),
	.demo:last-child {
		flex: 1;
	}
	.media :global(.live) {
		border: 0;
	}
	.window {
		flex: 1;
		position: relative;
		display: block;
		aspect-ratio: 16 / 10;
		overflow: hidden;
	}
	.window :global(.geometrize) {
		height: 100%;
	}
	.window :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: left top;
	}
	.demo {
		display: flex;
		flex-direction: column;
		margin: 0;
	}
	.demo :global(.live) {
		flex: 1;
	}
	.demo figcaption {
		padding: 0.6rem var(--gap);
		border-top: var(--rule) solid var(--ink);
		background: var(--lilac);
		font-size: 0.875rem;
	}
	.parts li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem var(--gap);
	}
	.parts li + li {
		border-top: var(--rule) solid var(--ink);
	}
	.parts b {
		font-weight: 700;
		font-size: max(1.5rem, 3vw);
		line-height: 1;
		letter-spacing: -0.03em;
	}
	.parts span {
		font-size: max(0.8125rem, 1vw);
		text-align: right;
	}

	/* The back office of a lead: one screen at full width, two beside each other under it. */
	.panels {
		display: grid;
		border-top: var(--rule) solid var(--ink);
		background: var(--lilac);
	}
	.panels header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 2rem;
		padding: 1rem var(--gap) 0.75rem;
		border-bottom: var(--rule) solid var(--ink);
	}
	.panels h4 {
		margin: 0;
		font-weight: 800;
		font-size: max(1.5rem, 2.4vw);
		line-height: 1.05;
		letter-spacing: -0.03em;
	}
	.panels figure {
		min-width: 0;
		margin: 0;
		padding: var(--gap);
	}
	.panels figure + figure {
		border-top: var(--rule) solid var(--ink);
	}
	.panels a {
		display: block;
		overflow: hidden;
		border: var(--rule) solid var(--ink);
		background: var(--paper);
		cursor: zoom-in;
	}
	.panels a:hover {
		border-color: var(--orange);
	}
	.panels img {
		display: block;
		width: 100%;
		height: auto;
	}
	.panels figcaption {
		max-width: 62ch;
		margin-top: 0.75rem;
		font-size: 0.9375rem;
		line-height: 1.4;
	}
	.panels b {
		display: block;
		font-size: 1.0625rem;
		line-height: 1.25;
	}
	@container (min-width: 40rem) {
		.panels {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.panels header,
		.panels figure:nth-of-type(1) {
			grid-column: 1 / -1;
		}
		.panels figure:nth-of-type(3) {
			border-left: var(--rule) solid var(--ink);
		}
	}
	/* The window runs edge to edge and grows to the case's height beside the text. */
	@container (min-width: 62rem) {
		.case {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		.body {
			order: 1;
			padding: 1.4vw 1.39vw 1.6vw;
		}
		.body > :global(*) {
			margin-inline: 0;
		}
		h3 {
			margin-top: 0;
		}
		.media {
			border-block: 0;
			border-right: var(--rule) solid var(--ink);
		}
	}
	@media (pointer: coarse) {
		.go a {
			min-height: 2.75rem;
		}
	}
</style>
