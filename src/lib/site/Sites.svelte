<script lang="ts">
	// Smaller sites: a capture of each, its name and what it is under it, the facts folded.
	import type { Card } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Facts from './Facts.svelte';
	import Still from './Still.svelte';
	import Toggle from './Toggle.svelte';

	let { cards, total, level = 'h3' }: { cards: Card[]; total: number; level?: 'h2' | 'h3' } = $props();
</script>

<ul class="sites">
	{#each cards as c (c.id)}
		<li id={c.id}>
			{#if c.img}
				<!-- The picture goes where the name does, unless nobody else can open the site: then it opens itself, full size. -->
				{#if c.full}
					<a class="shot window zoom" href={c.full} aria-label={t('sites.enlarge', { name: c.name })}><Still src={c.img} /></a>
				{:else}
					<a class="shot window" href={c.href} tabindex="-1" aria-hidden="true"><Still src={c.img} /></a>
				{/if}
			{/if}
			<div class="site">
				<svelte:element this={level} class="name"><a href={c.href}>{c.name}</a></svelte:element>
				<p>{c.desc}</p>
			</div>
			<details class="how">
				<summary id="details-{c.id}">{t('work.details')}<Toggle /></summary>
				<Facts specs={c.specs} uses={c.uses} {total} />
			</details>
		</li>
	{/each}
</ul>

<style>
	/* The houses of the village: two to a row, the second a step further up the hill. */
	.sites {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(3rem, 5vw, 5.5rem) clamp(1.5rem, 5vw, 6rem);
	}
	li {
		min-width: 0;
		scroll-margin-top: calc(var(--bar) + 1rem);
	}
	li:nth-child(even) {
		position: relative;
		top: clamp(3rem, 7vw, 8rem);
	}
	.sites:has(li:nth-child(2)) {
		padding-bottom: clamp(3rem, 7vw, 8rem);
	}
	/* One alone lies along the row instead. */
	li:only-child {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		grid-template-rows: auto auto 1fr;
		gap: 0 clamp(1.5rem, 4vw, 4.5rem);
	}
	li:only-child .shot {
		grid-row: 1 / span 3;
	}
	.shot {
		display: block;
		transition: border-color 160ms;
	}
	.zoom {
		cursor: zoom-in;
	}
	.shot:hover {
		border-color: var(--forest);
	}
	.shot :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}
	.name {
		margin-top: 1.25rem;
		font-size: clamp(1.375rem, 2.2vw, 2.125rem);
	}
	li:only-child .name {
		margin-top: 0;
	}
	.name a {
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	.name a:hover {
		text-decoration: underline;
		text-decoration-thickness: 0.06em;
	}
	.site p {
		max-width: 52ch;
		margin-top: 0.5rem;
	}
	summary {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		width: fit-content;
		min-height: 2.75rem;
		scroll-margin-top: calc(var(--bar) + 1rem);
		font-weight: 700;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:hover {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.how :global(dl) {
		margin-top: 0.5rem;
	}
	@media (max-width: 700px) {
		.sites,
		li:only-child {
			grid-template-columns: minmax(0, 1fr);
		}
		.sites:has(li:nth-child(2)) {
			padding-bottom: 0;
		}
		li:nth-child(even) {
			top: 0;
		}
		li:only-child .name {
			margin-top: 1.25rem;
		}
	}
</style>
