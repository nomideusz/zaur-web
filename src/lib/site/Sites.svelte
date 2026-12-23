<script lang="ts">
	// Smaller sites, one ruled row each: a capture beside the name and what it is, the
	// facts folded in a column of their own.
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
					<a class="shot zoom" href={c.full} aria-label={t('sites.enlarge', { name: c.name })}><Still src={c.img} /></a>
				{:else}
					<a class="shot" href={c.href} tabindex="-1" aria-hidden="true"><Still src={c.img} /></a>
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
	li {
		display: grid;
		grid-template-columns: minmax(14rem, 34vw) minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 0 1.39vw;
		align-items: start;
		padding: 1.1rem 1.39vw 1.3rem;
	}
	li + li {
		border-top: var(--rule) solid var(--ink);
	}
	li:target {
		background: var(--chip);
	}
	.shot {
		display: block;
		overflow: hidden;
		border: var(--rule) solid var(--ink);
	}
	.zoom {
		cursor: zoom-in;
	}
	.shot:hover {
		border-color: var(--orange);
	}
	.shot :global(img) {
		display: block;
		width: 100%;
		height: auto;
	}
	.name {
		font-weight: 800;
		font-size: max(1.5rem, 2.2vw);
		line-height: 1.1;
		letter-spacing: -0.035em;
	}
	.name a {
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	.name a:hover {
		text-decoration: underline;
	}
	.site p {
		max-width: 52ch;
		margin-top: 0.5rem;
	}
	/* In a row the fold is an action, flush right like every other. */
	summary {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.6rem;
		min-height: 2.25rem;
		scroll-margin-top: 1rem;
		font-weight: 700;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:hover {
		text-decoration: underline;
	}
	/* Tablets: the capture in a column of its own, the text and facts beside it. */
	@media (max-width: 900px) {
		li {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			gap: 0 1.25rem;
			padding: 1rem 1rem 1.25rem;
		}
		.shot {
			grid-row: 1 / span 2;
		}
		.how {
			grid-column: 2;
		}
		.name {
			font-size: 1.375rem;
		}
	}
	/* Phones: the text runs round a small capture; the fold takes the full width. */
	@media (max-width: 600px) {
		li {
			display: flow-root;
		}
		.shot {
			float: left;
			width: 7.5rem;
			margin: 0.25rem 1rem 0.5rem 0;
		}
		.how {
			clear: both;
			padding-top: 0.5rem;
		}
	}
	@media (pointer: coarse) {
		summary {
			min-height: 2.75rem;
		}
	}
</style>
