<script lang="ts">
	// One product in full: what it is, what I built, what is known of it, the site itself.
	// Two columns where its container is wide, a stack where it is narrow (the sheet, a phone).
	import Live from '#lib/Live.svelte';
	import { host, shot, type Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import { phoneFor } from '#lib/plates';
	import Facts from './Facts.svelte';
	import Icon from './Icon.svelte';
	import SearchCharts from './SearchCharts.svelte';
	import Still from './Still.svelte';

	let { w, live, total }: { w: Work; live: string[]; total: number } = $props();

	const title = $derived(w.title ?? host(w.href));
	const view = $derived(w.view ?? w.href);
	const demos = $derived(w.demos ?? []);
	// Where the product asks for an account first, its demo is the door.
	const door = $derived(demos[0]?.href ?? w.href);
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
				<a class="act" href={door}>{t('work.open', { host: host(door) })}<Icon name="open" /></a>
				{#if door !== w.href}<a href={w.href}>{t('work.open', { host: host(w.href) })}</a>{/if}
				{#if w.also}<a href={w.also}>{t('work.open', { host: host(w.also) })}</a>{/if}
				{#if w.source}<a href={w.source}>{t('work.source')}</a>{/if}
			</p>
			<Facts specs={w.proof ?? []} uses={w.uses} {total} />
			{#if w.id === 'szkolyjogi'}<SearchCharts id={w.id} />{/if}
		</div>
		<div class="media">
			{#if demos.length}
				{#each demos as d (d.href)}
					<figure>
						{#if live.includes(d.href)}
							<Live href={d.href} name={d.name} shot={shot(d.id)} phone={phoneFor(d.id)} />
						{:else}
							<a class="window still" href={d.href} aria-label={d.name}><Still src={shot(d.id)!} top /></a>
						{/if}
						<figcaption>{d.note}</figcaption>
					</figure>
				{/each}
			{:else if shot(w.id) && live.includes(view)}
				<Live href={view} name={w.name} shot={shot(w.id)} phone={phoneFor(w.id)} />
			{:else if shot(w.id)}
				<a class="window still" href={w.href} tabindex="-1" aria-hidden="true"><Still src={shot(w.id)!} top /></a>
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
					<a class="window" href={p.src} aria-label={p.name}><img src={p.src} alt="" width={i ? 1440 : 1920} height={i ? 900 : 1600} loading="lazy" decoding="async" /></a>
					<figcaption><b>{p.name}</b>{#if p.note} {p.note}{/if}</figcaption>
				</figure>
			{/each}
		</section>
	{/if}
</article>

<style>
	article {
		container-type: inline-size;
	}
	.case {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 2.5rem;
		padding: clamp(1.75rem, 4cqw, 3rem) 0;
	}
	.body,
	.media,
	.panels {
		min-width: 0;
		margin-inline: var(--inset, 0);
	}
	h3 {
		font-size: clamp(2rem, 7cqw, 3.75rem);
		line-height: 1.04;
	}
	h3 a {
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
		text-decoration-thickness: 0.05em;
	}
	.meta {
		margin-top: 0.4rem;
		color: var(--quiet);
	}
	.what {
		max-width: 52ch;
		margin-top: 1rem;
		font-size: clamp(1.0625rem, 2.2cqw, 1.3125rem);
		line-height: 1.42;
	}
	h4 {
		margin-block: 2rem 0.6rem;
		font-size: 1.1875rem;
	}
	.built {
		max-width: 66ch;
		padding-left: 1.1em;
		list-style: disc;
	}
	.built li::marker {
		color: var(--quiet);
	}
	.built li + li {
		margin-top: 0.6rem;
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.5rem;
		margin-top: 1.5rem;
		font-weight: 700;
	}
	.go a:not(.act) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	.body > :global(dl) {
		margin-top: 2rem;
	}
	.media {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 2rem;
		align-content: start;
	}
	.still {
		position: relative;
		display: block;
		aspect-ratio: 16 / 10;
	}
	.still :global(.geometrize) {
		height: 100%;
	}
	.still :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: left top;
	}
	figure {
		min-width: 0;
		margin: 0;
	}
	figcaption {
		max-width: 62ch;
		margin-top: 0.75rem;
		font-size: 0.9375rem;
	}
	.parts li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.7rem 0;
		border-top: 1px solid var(--line);
	}
	.parts b {
		font-size: clamp(1.375rem, 4cqw, 2rem);
		line-height: 1.1;
		letter-spacing: -0.025em;
	}

	/* The back office: one screen at full width, two beside each other under it. */
	.panels {
		display: grid;
		gap: 2rem;
		padding-block: 1rem 3.5rem;
	}
	.panels h4 {
		margin: 0;
		font-size: clamp(1.5rem, 4.4cqw, 2.25rem);
	}
	.panels header p {
		margin-top: 0.3rem;
		color: var(--quiet);
	}
	.panels a {
		display: block;
		cursor: zoom-in;
		transition: border-color 160ms;
	}
	.panels a:hover {
		border-color: var(--forest);
	}
	.panels img {
		display: block;
		width: 100%;
		height: auto;
	}
	.panels b {
		display: block;
		font-size: 1.0625rem;
	}
	@container (min-width: 40rem) {
		.panels {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.panels header,
		.panels figure:nth-of-type(1) {
			grid-column: 1 / -1;
		}
	}
	/* On a page of its own the site stands beside its story, and waits while that is read. */
	@container (min-width: 66rem) {
		.case {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: clamp(2.5rem, 5cqw, 5rem);
		}
		h3 {
			font-size: clamp(2.25rem, 3.6cqw, 3.75rem);
		}
		.what {
			font-size: 1.1875rem;
		}
		.media {
			order: 1;
		}
		.media > :global(*) {
			position: sticky;
			top: calc(var(--bar) + 1.5rem);
		}
	}
</style>
