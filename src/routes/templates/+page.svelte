<script lang="ts">
	// One-click deploys on Railway: a search, every template folded by its kind, and the tool
	// I run them with.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { panel } from '#lib/catalog';
	import { indexed, search as match, tokensOf, type Entry } from '#lib/find';
	import { i18n, pairs, t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import Toggle from '#lib/site/Toggle.svelte';
	import { scenes } from '#lib/trail/scenes';
	import Vista from '#lib/trail/Vista.svelte';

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

<Head path="/templates" title="{t('templates.heading')} · Bartosz Dymet" description={t('templates.facts')} />

<main id="main">
	<section id="templates" aria-labelledby="templates-h">
		<Vista scene={scenes.templates}>
			<h1 id="templates-h">{t('templates.heading')}</h1>
			<p>{t('templates.lede')}</p>
		</Vista>
		<div class="part catalog">
		<p class="facts">{t('templates.facts')}</p>
		<label class="find">{t('templates.search')} <input class="field" type="search" bind:value={find} autocomplete="off" spellcheck="false" /></label>
		<p class="note">{t('templates.stats', { deploys: num(deploys), running: num(running) })} {t('templates.referral')}</p>
		{#each groups as g (g.kind)}
			<details class="kind" open={!!needle}>
			<summary id="tpl-{kindSlug(g.kind)}"><h2>{kindName(g.kind)}</h2><span>{g.items.length}</span><Toggle /></summary>
			<ul>
				{#each g.items as tp (tp.slug)}
					<li id="tpl-{tp.slug}">
						<a class="name" href="#tpl-{tp.slug}">{tp.name}</a>
						<p>{tp.desc}</p>
						<span class="links">{#if tp.running}<span class="runs">{t('templates.running', { n: num(tp.running) })}</span>{/if}<a href={tp.deploy}>{t('templates.deploy')}</a>{#if tp.source}<a href={tp.source}>{t('templates.source')}</a>{:else}<span class="nosource" aria-hidden="true">{t('templates.source')}</span>{/if}</span>
					</li>
				{/each}
			</ul>
			</details>
		{:else}
			<p class="none">{t('templates.none', { q: find.trim() })}</p>
		{/each}
		</div>
	</section>

	<section class="part" id="dispatcher" aria-labelledby="dispatcher-name">
		<h2 id="dispatcher-name">Dispatcher</h2>
		<p class="lede">{t('templates.dispatcher.what')}</p>
		<p class="made">{t('templates.dispatcher.made')} {t('templates.dispatcher.note')}</p>
		<div class="screens">
			{#each dispatcher as p (p.src)}
				<figure>
					<a class="window" href={p.src} aria-label={p.name}><img src={p.src} alt="" width="1440" height="900" loading="lazy" decoding="async" /></a>
					<figcaption><b>{p.name}</b> {p.note}</figcaption>
				</figure>
			{/each}
		</div>
	</section>
</main>

<style>
	.facts {
		max-width: 62ch;
		margin-bottom: 2rem;
		font-size: clamp(1.05rem, 1.25vw, 1.25rem);
	}
	.catalog {
		margin-top: clamp(2.5rem, 5vw, 5rem);
	}
	.find {
		display: grid;
		gap: 0.5rem;
		max-width: 30rem;
		font-weight: 700;
		font-size: 1.1875rem;
	}
	.find input {
		width: 100%;
		height: 3.25rem;
		padding-inline: 1.1rem;
		font-weight: 500;
	}
	.note {
		max-width: 70ch;
		margin-block: 1rem 2.5rem;
		color: var(--quiet);
		font-size: 0.9375rem;
	}
	/* The kinds stand shut, a row each; a search opens those it finds something in. */
	.kind {
		border-top: 1px solid var(--line);
	}
	summary {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 4.25rem;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary h2 {
		font-size: clamp(1.375rem, 2vw, 1.875rem);
	}
	summary span {
		margin-inline-end: auto;
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
	}
	.kind ul {
		padding-bottom: 1.5rem;
	}
	.kind li {
		display: grid;
		grid-template-columns: minmax(12rem, 18rem) minmax(0, 62ch) 1fr;
		gap: 0.35rem 2rem;
		align-items: baseline;
		padding: 0.75rem;
		margin-inline: -0.75rem;
		border-radius: var(--nook);
		scroll-margin-top: calc(var(--bar) + 1rem);
	}
	.kind li:hover,
	.kind li:target {
		background: var(--mist);
	}
	.name {
		font-weight: 700;
		font-size: 1.0625rem;
		letter-spacing: -0.01em;
		text-decoration: none;
	}
	.none {
		padding: 1.25rem 0;
		border-top: 1px solid var(--line);
	}
	.links {
		display: flex;
		gap: 1.25rem;
		justify-self: end;
		white-space: nowrap;
	}
	.links a {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}
	.runs {
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
	}
	/* A template whose source is private keeps the Source link's width, so the
	   counts and deploy links stay in one column with the rows around it. */
	.nosource {
		visibility: hidden;
	}
	/* The tool behind the table: one screen large, two beside it. */
	.screens {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 2rem clamp(1.5rem, 2.5vw, 2.5rem);
		margin-top: 2.5rem;
	}
	.made {
		max-width: 58ch;
		margin-top: 0.75rem;
		color: var(--quiet);
	}
	figure {
		min-width: 0;
		margin: 0;
	}
	figure:first-child {
		grid-area: 1 / 1 / span 2 / span 2;
	}
	figcaption {
		max-width: 52ch;
		margin-top: 0.75rem;
	}
	figcaption b {
		display: block;
	}
	.screens a {
		display: block;
		cursor: zoom-in;
		transition: border-color 160ms;
	}
	.screens a:hover {
		border-color: var(--forest);
	}
	.screens img {
		display: block;
		width: 100%;
		height: auto;
	}
	@media (max-width: 900px) {
		.kind li,
		.screens {
			grid-template-columns: minmax(0, 1fr);
		}
		figure:first-child {
			grid-area: auto;
		}
		.links {
			flex-wrap: wrap;
			gap: 0.25rem 1.25rem;
			justify-self: start;
		}
	}
	@media (pointer: coarse) {
		.links a {
			min-height: 2.75rem;
		}
	}
</style>
