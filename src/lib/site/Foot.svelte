<script lang="ts">
	import { localizeHref } from '@nomideusz/svelte-i18n';
	import { github, linkedin } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import { languages, routing } from '#lib/i18n-routing';

	let { path }: { path: string } = $props();
	const locale = i18n.locale;
</script>

<footer>
	<p class="hire">{t('foot.hire')}</p>
	<a class="write" href="mailto:bartek@zaur.app">bartek@zaur.app</a>
	<div class="small">
		<p>{t('foot.copyright')}</p>
		<a href={github}>GitHub</a>
		<a href={linkedin}>LinkedIn</a>
		<!-- Each language in its own name, as plain links: a static page needs no menu.
		     A full load, because the language is read once as the page starts (+layout). -->
		<span class="langs">
			{#each routing.supportedLocales as l (l)}
				<a href={localizeHref(path, l, routing)} hreflang={l} lang={l} data-sveltekit-reload aria-current={l === locale ? 'page' : undefined}>
					{languages[l]}
				</a>
			{/each}
		</span>
	</div>
</footer>

<style>
	/* Every page closes on one more programme row: the address, at poster scale. */
	footer {
		background: var(--cream);
		color: var(--forest);
		--gutter: var(--edge);
	}
	.hire {
		padding: 2.4vw var(--gutter) 0;
		font-weight: 700;
		font-size: max(1.125rem, 1.45vw);
	}
	.write {
		display: block;
		width: fit-content;
		max-width: 100%;
		padding: 0.6vw var(--gutter) 0.3em;
		font-weight: 700;
		/* On the narrowest phones it shrinks before it would break. */
		font-size: min(10.8vw, 6rem);
		line-height: 1;
		letter-spacing: -0.04em;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.write:hover,
	.write:focus-visible {
		background: var(--forest);
		color: var(--paper);
	}
	.small {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		padding: 1.25rem var(--gutter) 2rem;
		border-top: 1px solid #112e3030;
		font-size: 0.9375rem;
	}
	.langs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
	}
	.langs [aria-current] {
		font-weight: 700;
		text-decoration: none;
	}
	@media (max-width: 900px) {
		.hire {
			padding-top: 1.5rem;
		}
		.write {
			padding-top: 0.4rem;
		}
	}
	@media (pointer: coarse) {
		.small {
			align-items: center;
		}
		.small a {
			display: inline-flex;
			align-items: center;
			min-height: 2.75rem;
		}
	}
</style>
