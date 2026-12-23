<script lang="ts">
	// The foot of every page. The trail already ends on the address, so its foot leaves it
	// out, and is the one place that points to the templates.
	import { localizeHref } from '@nomideusz/svelte-i18n';
	import { github, linkedin, to } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import { here } from '#lib/trail/here.svelte';
	import { languages, routing } from '#lib/i18n-routing';

	let { path, home }: { path: string; home: boolean } = $props();
	const locale = i18n.locale;
</script>

<footer class={{ home }}>
	{#if !home}
		<div class="write">
			<p>{t('foot.hire')}</p>
			<a href="mailto:bartek@zaur.app">bartek@zaur.app</a>
		</div>
	{/if}
	<nav aria-label={t('nav.foot')}>
		{#if home}
			<a href="#top">{t('trail.top')}</a>
			<a href={to('/packages')}>{t('nav.packages')}</a>
			<a href={to('/clients')}>{t('nav.clients')}</a>
			<a href={to('/templates')}>{t('nav.templates')}</a>
		{:else}
			<a href={to('/')}>{t('trail.top')}</a>
			<a href={github}>GitHub</a>
			<a href={linkedin}>LinkedIn</a>
		{/if}
	</nav>
	<!-- Each language in its own name, as plain links: a static page needs no menu.
	     A full load, because the language is read once as the page starts (+layout). -->
	<div class="langs">
		{#each routing.supportedLocales as l (l)}
			<a href="{localizeHref(path, l, routing)}{here.stop && `#${here.stop}`}" hreflang={l} lang={l} data-sveltekit-reload aria-current={l === locale ? 'page' : undefined}>
				{languages[l]}
			</a>
		{/each}
	</div>
	<p class="copyright">{t('foot.copyright')}</p>
</footer>

<style>
	footer {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.75rem 3rem;
		align-items: center;
		margin-top: var(--space);
		padding: clamp(2.5rem, 5vw, 5rem) var(--edge) clamp(1.5rem, 2.5vw, 2.5rem);
		background: var(--forest);
		color: var(--cream);
		font-size: 0.9375rem;
	}
	/* Under the last picture of the trail it is only its foot, and comes up over it. */
	.home {
		position: relative;
		z-index: 1;
		gap: 0 3rem;
		margin-top: 0;
		padding-block: 0.9rem;
	}
	.write {
		grid-column: 1 / -1;
		margin-bottom: clamp(2rem, 4vw, 4rem);
	}
	.write p {
		font-size: clamp(1.0625rem, 1.3vw, 1.25rem);
	}
	.write a {
		display: inline-block;
		margin-top: 0.15em;
		font: italic 900 clamp(2rem, 8.6vw, 5rem)/1.15 var(--display);
		letter-spacing: -0.03em;
		color: var(--ember);
		text-decoration-color: transparent;
		transition: text-decoration-color 160ms;
	}
	.write a:is(:hover, :focus-visible) {
		text-decoration-color: var(--ember);
		text-decoration-thickness: 0.06em;
		text-underline-offset: 0.14em;
	}
	nav,
	.langs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.75rem;
	}
	.langs {
		justify-content: flex-end;
		gap: 0 1.25rem;
	}
	nav a,
	.langs a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		text-decoration: none;
	}
	nav a:hover,
	.langs a:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
	.langs [aria-current] {
		font-weight: 700;
	}
	.copyright {
		grid-column: 1 / -1;
		color: rgb(253 241 218 / 0.76);
		font-size: 0.875rem;
	}
	@media (max-width: 900px) {
		footer {
			grid-template-columns: minmax(0, 1fr);
		}
		.langs {
			justify-content: flex-start;
		}
		/* Each row on one line, on narrow phones too. */
		.home :is(nav, .langs) {
			gap: 0 clamp(0.35rem, 2.4vw, 1.25rem);
			font-size: clamp(0.8125rem, 3.85vw, 0.9375rem);
		}
	}
</style>
