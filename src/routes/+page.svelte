<script lang="ts">
	import { catalog, github, linkedin, origin, to } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import Details from '#lib/site/Details.svelte';
	import Icon from '#lib/site/Icon.svelte';
	import Trail from '#lib/trail/Trail.svelte';
	import { nights } from '#lib/trail/nights';
	import { scenes, type Scene } from '#lib/trail/scenes';
	import { wind } from '#lib/trail/wind.svelte';

	let { data } = $props();
	const { products, pkgs } = catalog();
	// Somebody in red went on ahead with a suitcase, and Zaur follows, all the way to the
	// bench above the clouds. The lines at each stop are what they left behind.
	const itinerary: [id: string, scene: Scene][] = [
		['top', scenes.valley],
		['szkolyjogi', scenes.studio],
		['fixtar', scenes.shop],
		['zaur', scenes.mail],
		['jobs', scenes.jobs],
		['kompi', scenes.kompi],
		['kruk', scenes.kruk],
		['kino', scenes.kino],
		['festivals', scenes.festivals],
		['contact', scenes.summit]
	];
	const stops = itinerary.map(([id, scene]) => {
		const work = products.find((w) => w.id === id);
		return { id, scene, work, href: work && (work.demos?.[0].href ?? work.href), demo: !!(work?.demos || work?.demo) };
	});
	const title = t('meta.title');
	const description = t('meta.description');
	const url = `${origin}${to('/')}`;
	const ld = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'ProfilePage',
				'@id': `${url}#page`,
				url,
				name: title,
				description,
				inLanguage: i18n.locale,
				mainEntity: { '@id': `${origin}/#me` }
			},
			{
				'@type': 'Person',
				'@id': `${origin}/#me`,
				name: 'Bartosz Dymet',
				jobTitle: t('meta.jobTitle'),
				url: `${origin}/`,
				email: 'bartek@zaur.app',
				address: { '@type': 'PostalAddress', addressLocality: 'Kraków', addressCountry: 'PL' },
				knowsAbout: [
					'Svelte',
					'SvelteKit',
					'TypeScript',
					'Node.js',
					'PostgreSQL',
					'JMAP',
					'OpenID Connect',
					'Web accessibility',
					'Web performance'
				],
				knowsLanguage: ['pl', 'en'],
				sameAs: [github, linkedin, 'https://www.npmjs.com/~nomideusz']
			}
		]
	};
</script>

<Head path="/" {title} {description} {ld} />
<svelte:head>
	<link rel="preload" media="(max-width: 760px) and (orientation: portrait)" href={scenes.valley.small} as="image" fetchpriority="high" />
	<link rel="preload" media="not all and (max-width: 760px) and (orientation: portrait)" href={scenes.valley.art} as="image" fetchpriority="high" />
</svelte:head>

<main id="main">
	<Trail {stops}>
		{#snippet copy(i, night)}
			{const { id, work: w, href, demo } = $derived(stops[i])}
			<div class={['copy', { intro: id === 'top', end: id === 'contact', night: night || stops[i].scene.night }]}>
				{#if w}
					<!-- The heading keeps its secret; the name is there for whoever listens to the page. -->
					<h2 id="name-{id}" tabindex="-1">
						<span class="sr">{w.name}.</span>
						{#if id === 'szkolyjogi' && !night}
							<span class={['breath', { still: !wind.on }]}>
								<span>{t('say.szkolyjogi')}</span>
								<span class="out">{t('say.out')}</span>
							</span>
						{:else}
							{t((night ? 'night.' : 'say.') + id)}
						{/if}
					</h2>
					<div class="actions">
						<a class="primary" {href}><span>{w.name}{#if demo}{' '}<span class="light">{t('trail.tag')}</span>{:else}<span class="sr">, {t('trail.visit')}</span>{/if}</span><Icon name="open" /></a>
						<Details {w} scene={night ? nights[id]! : stops[i].scene} live={data.live} total={pkgs.length} />
					</div>
				{:else if id === 'top'}
					<h1 id="name-top" tabindex="-1" style:--letters={t((night ? 'night.' : 'say.') + 'top').length}>{t((night ? 'night.' : 'say.') + 'top')}</h1>
					<div class="actions">
						<a class="primary" href="mailto:bartek@zaur.app"><Icon name="letter" />{t('trail.contact')}</a>
						{@render elsewhere()}
					</div>
				{:else}
					<h2 id="name-{id}" tabindex="-1">{t((night ? 'night.' : 'say.') + 'contact')}</h2>
					<div class="actions">
						<a class="primary" href="mailto:bartek@zaur.app">{t('trail.yes')}</a>
						<a class="primary no" href={github}><span>{t('trail.no')} <span class="light">GitHub</span></span><Icon name="open" /></a>
					</div>
					<div class="actions plain">
						<a class="social" href="mailto:bartek@zaur.app">bartek@zaur.app</a>
						<a class="social" href={linkedin}>LinkedIn <Icon name="open" /></a>
					</div>
				{/if}
			</div>
		{/snippet}
	</Trail>
</main>

{#snippet elsewhere()}
	<a class="social" href={github}>GitHub <Icon name="open" /></a>
	<a class="social" href={linkedin}>LinkedIn <Icon name="open" /></a>
{/snippet}

<style>
	.night {
		color: var(--cream);
	}
	/* The words hang around one height in the sky, but never climb into the bar. */
	.copy {
		--mid: 36%;
		--from: calc(var(--bar) + 1.5svh);
		position: absolute;
		top: var(--from);
		height: calc(2 * (var(--mid) - var(--from)));
		align-content: safe center;
		left: var(--edge);
		width: 43%;
	}
	.copy.intro {
		--mid: 41%;
		width: 61%;
	}
	h1,
	h2 {
		font: italic 900 min(7.4vw, 13svh, 7rem)/0.98 var(--display);
		letter-spacing: -0.022em;
		word-spacing: 0;
		color: var(--rust);
	}
	.copy h2 {
		max-width: 6em;
	}
	.end h2 {
		max-width: 5.6em;
	}
	.night :is(h1, h2) {
		color: var(--ember);
	}
	h1 {
		white-space: nowrap;
		/* As large as the greeting's own length allows, whatever the language. */
		font-size: min(19vw, 33svh, 20rem, calc(92vw / var(--letters) / var(--wide, 1)));
		line-height: 0.86;
		letter-spacing: -0.035em;
		margin-left: -0.02em;
	}
	/* Cyrillic letters are wider: at the same count the greeting ran into the bright sky. */
	:global(:lang(uk)) h1 {
		--wide: 1.16;
	}
	/* The longest words of the five languages. */
	:global(:lang(uk)) h2 {
		font-size: min(6vw, 11svh, 5.8rem);
	}
	/* The first stop breathes as it says: in for four seconds, out for six. */
	.breath {
		display: grid;
	}
	.breath > span {
		grid-area: 1 / 1;
	}
	.breath > .out {
		opacity: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.breath:not(.still) > span {
			animation: in 10s ease-in-out infinite;
		}
		.breath:not(.still) > .out {
			animation-name: out;
		}
	}
	@keyframes in {
		0%,
		36%,
		100% {
			opacity: 1;
			letter-spacing: -0.022em;
		}
		42%,
		94% {
			opacity: 0;
			letter-spacing: 0.004em;
		}
	}
	@keyframes out {
		0%,
		36%,
		100% {
			opacity: 0;
			letter-spacing: 0.004em;
		}
		42%,
		94% {
			opacity: 1;
			letter-spacing: -0.022em;
		}
	}
	.copy.end {
		width: 50%;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: clamp(1rem, 2vw, 2.25rem);
		margin-top: clamp(1.2rem, 3.8svh, 3rem);
		font-weight: 700;
		font-size: clamp(1rem, 1.16vw, 1.25rem);
	}
	.primary,
	.social {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		gap: 0.6em;
		min-height: 44px;
		text-decoration: none;
	}
	.social {
		gap: 0.26em;
		font-weight: 500;
	}
	.social :global(svg) {
		width: 0.96em;
		height: 0.96em;
	}
	.social:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
	.plain {
		margin-top: 0.4rem;
	}
	.primary {
		color: var(--cream);
		background: var(--forest);
		padding: 0.95em 1.42em;
		border-radius: 2em;
		line-height: 1.1;
		transition: background-color 160ms;
	}
	.primary:hover {
		background: var(--pine);
	}
	/* What stands behind a name: a demo, or an address. */
	.light {
		font-weight: 500;
	}
	.night .primary {
		color: var(--forest);
		background: var(--ember);
	}
	.night .primary:hover {
		background: var(--dawn);
	}
	.night .no {
		color: var(--cream);
		background: none;
		box-shadow: inset 0 0 0 1.5px var(--cream);
	}
	.night .no:hover {
		color: var(--forest);
		background: var(--cream);
	}
	.copy :focus-visible {
		outline-color: currentColor;
		outline-offset: 5px;
	}
	/* Only ever reached by a link to the stop: the whole picture shows where one is. */
	.copy :is(h1, h2):focus {
		outline: none;
	}
	.primary:focus-visible {
		outline-color: var(--forest);
	}
	.night .primary:focus-visible {
		outline-color: var(--cream);
	}
	@media (max-aspect-ratio: 4/3) {
		.copy,
		.copy.intro {
			top: calc(var(--bar) + 2.5svh);
			height: auto;
			width: 57%;
		}
		.copy h2 {
			font-size: min(6.4vw, 6rem);
		}
	}
	@media (max-aspect-ratio: 1/1), (max-width: 760px) and (orientation: portrait) {
		.copy,
		.copy.intro {
			top: calc(var(--bar) + 7svh);
			height: auto;
			width: calc(100% - 2 * var(--edge));
		}
		.copy h2 {
			font-size: min(13.6vw, 8.6svh, 6rem);
			max-width: none;
		}
		:global(:lang(uk)) .copy h2 {
			font-size: min(10.4vw, 7svh, 5rem);
		}
		h1 {
			font-size: min(37vw, 20svh, 15rem, calc(136vw / var(--letters)));
		}
		.copy.end {
			top: calc(var(--bar) + 2.5svh);
			width: calc(100% - 2 * var(--edge));
		}
		.actions {
			margin-top: 1.25rem;
			gap: 1.2rem;
		}
		.primary {
			padding: 0.82em 1.05em;
		}
	}
	@media (max-width: 760px) {
		.actions {
			flex-wrap: wrap;
			font-size: 0.94rem;
			gap: 0.5rem 1rem;
		}
		.end .plain {
			margin-top: 0.25rem;
		}
	}
	@media (min-aspect-ratio: 2/1) {
		.copy {
			--mid: 33%;
		}
		.copy.intro {
			--mid: 32%;
		}
	}
	@media (orientation: landscape) and (max-width: 930px) {
		.copy {
			--mid: 34%;
		}
		.actions {
			gap: 1rem;
		}
		.copy.intro {
			width: 65%;
		}
	}
	@media (max-width: 380px) {
		.actions {
			gap: 0.5rem 0.75rem;
			font-size: 0.875rem;
		}
		.primary {
			padding: 0.72em 0.55em;
		}
	}
	@media (max-height: 740px) and (orientation: portrait) {
		.copy,
		.copy.intro {
			top: calc(var(--bar) + 3svh);
		}
	}
	/* A short laptop window: less sky, so the longest texts tighten. */
	@media (max-height: 740px) and (min-aspect-ratio: 4/3) {
		h1 {
			font-size: min(19vw, 27svh, calc(92vw / var(--letters) / var(--wide, 1)));
		}
		.copy h2 {
			font-size: min(6.4vw, 11svh);
		}
		.end h2 {
			font-size: min(5.4vw, 9.6svh);
		}
		.end .actions {
			margin-top: 2svh;
		}
		.end .plain {
			margin-top: 0;
		}
	}
	@media (max-height: 640px) and (orientation: landscape) {
		.copy,
		.copy.intro {
			top: var(--bar);
			height: auto;
			width: 65%;
		}
		.actions {
			font-size: 0.9rem;
			gap: 1rem;
			margin-top: 0.85rem;
		}
		.copy h2 {
			font-size: min(7vw, 4rem);
		}
		h1 {
			font-size: min(15vw, 25svh);
		}
	}
	/* A small window, wider than it is tall: the closing words must end above the path. */
	@media (max-height: 660px) and (max-width: 930px) and (orientation: landscape) {
		.copy.end {
			top: calc(var(--bar) + 1svh);
			height: auto;
			width: calc(100% - 2 * var(--edge));
		}
		.end .actions {
			margin-top: 0.8rem;
		}
	}
	@media (max-height: 539px) and (orientation: landscape) {
		.copy,
		.copy.intro {
			top: calc(var(--bar) + 1.8svh);
		}
		.copy h2 {
			font-size: min(7vw, 13svh);
		}
		h1 {
			font-size: min(13vw, 24svh);
		}
		.actions {
			margin-top: 0.65rem;
		}
		/* All of it stands in the sky, over the grass and over his head. */
		.copy.end {
			top: calc(var(--bar) + 1svh);
			width: calc(100% - 2 * var(--edge));
		}
		.end .actions {
			margin-top: 0.4rem;
		}
		.end .primary {
			padding-block: 0.5em;
		}
	}
	/* Keep the links up in the sky on small landscape phones. */
	@media (max-height: 539px) and (max-width: 720px) and (orientation: landscape) {
		.actions {
			margin-top: 0.45rem;
		}
		.primary {
			padding-block: 0.5em;
		}
	}
</style>
