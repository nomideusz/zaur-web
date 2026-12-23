<script lang="ts">
	// One-click deploys on Railway: a search, every template folded by its kind, and the tool
	// I run them with.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { panel } from '#lib/catalog';
	import { indexed, search as match, tokensOf, type Entry } from '#lib/find';
	import { i18n, pairs, t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import Toggle from '#lib/site/Toggle.svelte';

	let { data } = $props();

	const intl = intlLocale(i18n.locale);
	const num = (x: number) => x.toLocaleString(intl);
	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const items = data.templates.flatMap((g) => g.items);
	const deploys = items.reduce((n, tp) => n + tp.deploys, 0);
	const running = items.reduce((n, tp) => n + tp.running, 0);
	// Screens of a local build answered by generated data only.
	const dispatcher = pairs('templates.dispatcher.panels').map(([name, note], i) => ({ src: panel(`dispatcher-${i + 1}`), name, note }));

	// Group names come from templates.ts in English; the key is their slug.
	const kindSlug = (kind: string) => kind.toLowerCase().replace(/[^a-z]+/g, '-');
	const kindName = (kind: string) => t(`templates.kind.${kindSlug(kind)}`);
	// The templates narrowed to what is typed: name, blurb or repo; a group with no match goes.
	// svelte-search's matching ranks them (lib/find), so a typo still finds its
	// template; under three letters, a plain substring is all a query can carry.
	let find = $state('');
	const needle = $derived(find.trim().toLocaleLowerCase(intl));
	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const tplEntries = indexed(data.templates.flatMap((g) => g.items.map((tp): Entry => ({ kind: 'template', name: tp.name, text: `${tp.desc} ${tp.slug}`, href: tp.slug }))));
	const groups = $derived.by(() => {
		if (!tokensOf(find).length) {
			return data.templates
				.map((g) => ({ ...g, items: g.items.filter((tp) => `${tp.name} ${tp.desc} ${tp.slug}`.toLocaleLowerCase(intl).includes(needle)) }))
				.filter((g) => g.items.length);
		}
		const rank = new Map(match(tplEntries, find).map((r) => [r.href, r.score]));
		return data.templates
			.map((g) => ({ ...g, items: g.items.filter((tp) => rank.has(tp.slug)).sort((a, b) => rank.get(b.slug)! - rank.get(a.slug)!) }))
			.filter((g) => g.items.length);
	});
</script>

<Head path="/templates" title="{t('templates.heading')} · Bartosz Dymet" description={t('templates.lede')} />

<main id="main">
	<section id="templates" aria-labelledby="templates-h">
		<div class="strip"><h1 id="templates-h">{t('templates.heading')} <span>· {num(items.length)}</span></h1></div>
		<p class="lede">{t('templates.lede')}</p>
		<div class="fold">
		<p class="t-note">{t('templates.stats', { deploys: num(deploys), running: num(running) })} {t('templates.referral')}</p>
		<div class="t-find">
			<label>{t('templates.search')} <input type="search" bind:value={find} autocomplete="off" spellcheck="false" /></label>
		</div>
		{#each groups as g (g.kind)}
			<details class="kind" open={!!needle}>
			<summary id="tpl-{kindSlug(g.kind)}"><h2>{kindName(g.kind)}</h2><span>{g.items.length}</span><Toggle /></summary>
			<ul class="table">
				{#each g.items as tp (tp.slug)}
					<li id="tpl-{tp.slug}">
						<a class="t-name" href="#tpl-{tp.slug}">{tp.name}</a>
						<p>{tp.desc}</p>
						<span class="t-src">{#if tp.running}<span class="t-runs">{t('templates.running', { n: num(tp.running) })}</span>{/if}<a href={tp.deploy}>{t('templates.deploy')}</a>{#if tp.source}<a href={tp.source}>{t('templates.source')}</a>{:else}<span class="t-nosrc" aria-hidden="true">{t('templates.source')}</span>{/if}</span>
					</li>
				{/each}
			</ul>
			</details>
		{:else}
			<p class="t-none">{t('templates.none', { q: find.trim() })}</p>
		{/each}
		<section class="backstage" id="dispatcher" aria-labelledby="dispatcher-name">
			<header>
				<h2 id="dispatcher-name">Dispatcher</h2>
				<p>{t('templates.dispatcher.what')}</p>
				<p>{t('templates.dispatcher.made')} {t('templates.dispatcher.note')}</p>
			</header>
			{#each dispatcher as p (p.src)}
				<figure>
					<a href={p.src} aria-label={p.name}><img src={p.src} alt="" width="1440" height="900" loading="lazy" decoding="async" /></a>
					<figcaption><b>{p.name}</b> {p.note}</figcaption>
				</figure>
			{/each}
		</section>
		</div>
	</section>
</main>

<style>
	.fold {
		padding: 1.25rem var(--gutter) 3rem;
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
	/* The kinds stand shut, a row each; a search opens those it finds something in. */
	.kind {
		border-top: var(--rule) solid var(--ink);
	}
	summary {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.25rem;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary h2 {
		font-weight: 800;
		font-size: 1.5rem;
		line-height: 1.1;
		letter-spacing: -0.035em;
	}
	summary span {
		margin-inline-end: auto;
		font-variant-numeric: tabular-nums;
	}
	summary:hover h2 {
		text-decoration: underline;
	}
	.table li {
		display: grid;
		grid-template-columns: minmax(12rem, 18rem) minmax(0, 62ch) auto;
		gap: 0.5rem 2rem;
		align-items: baseline;
		padding: 0.75rem 0;
		border-top: var(--rule) solid var(--ink);
	}
	.t-name {
		font-weight: 800;
		font-size: 1.125rem;
	}
	a.t-name {
		text-decoration: none;
	}
	a.t-name:hover {
		text-decoration: underline;
	}
	.table li:target {
		background: var(--chip);
	}
	.t-note {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	/* The tool behind the table: three screens in one row. */
	.backstage {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.5rem 1.39vw;
		padding: 2.5rem 0 1.5rem;
		border-top: var(--rule) solid var(--ink);
	}
	.backstage header {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
		gap: 0.5rem 1.39vw;
		align-items: baseline;
	}
	.backstage h2 {
		margin: 0;
		font-weight: 800;
		font-size: max(1.5rem, 2.2vw);
		line-height: 1.05;
		letter-spacing: -0.035em;
	}
	.backstage figure {
		min-width: 0;
		margin: 0;
	}
	.backstage figcaption {
		max-width: 52ch;
		margin-top: 0.6rem;
	}
	.backstage b {
		display: block;
	}
	/* A native search box that narrows the rows. */
	.t-find {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.5rem;
		margin-block: 1.25rem 1.5rem;
	}
	.t-find label {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-weight: 700;
	}
	.t-find input {
		width: 18rem;
		height: 2.25rem;
		padding: 0 0.6rem;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		font-weight: 500;
	}
	/* The browser's clear button is tinted blue; ink, like everything else. */
	.t-find input::-webkit-search-cancel-button {
		filter: grayscale(1) brightness(0);
	}
	.t-none {
		padding: 0.75rem 0;
		border-top: var(--rule) solid var(--ink);
	}
	.t-runs {
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
	}
	.t-src {
		display: flex;
		gap: 1.25rem;
		justify-self: end;
		white-space: nowrap;
	}
	/* A template whose source is private keeps the Source link's width, so the
	   counts and deploy links stay in one column with the rows around it. */
	.t-nosrc {
		visibility: hidden;
	}

	.backstage a {
		display: block;
		overflow: hidden;
		border: var(--rule) solid var(--ink);
		background: var(--paper);
		cursor: zoom-in;
	}
	.backstage a:hover {
		border-color: var(--orange);
	}
	.backstage img {
		display: block;
		width: 100%;
		height: auto;
	}
	.t-src a {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}
	@media (max-width: 900px) {
		.backstage,
		.backstage header {
			grid-template-columns: minmax(0, 1fr);
		}
		.table li {
			grid-template-columns: minmax(0, 1fr);
		}
		.t-src {
			flex-wrap: wrap;
			gap: 0.25rem 1.25rem;
			justify-self: start;
		}
		.t-find label {
			flex: 1 1 100%;
			flex-wrap: wrap;
			gap: 0.25rem 0.75rem;
			min-width: 0;
		}
		.t-find input {
			flex: 1 1 12rem;
			width: auto;
			min-width: 0;
		}
	}
	@media (pointer: coarse) {
		.t-src a {
			min-height: 2.75rem;
		}
	}
</style>
