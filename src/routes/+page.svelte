<script lang="ts">
	import { onMount } from 'svelte';
	import { catalog, github, linkedin, origin, to } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import Head from '#lib/site/Head.svelte';
	import Details from '#lib/site/Details.svelte';
	import Icon from '#lib/site/Icon.svelte';
	import Zaur from '#lib/trail/Zaur.svelte';
	import valley from '#lib/trail/valley.webp';
	import studio from '#lib/trail/studio.webp';
	import shop from '#lib/trail/shop.webp';
	import mail from '#lib/trail/mail.webp';
	import me from '#lib/me.webp';

	let { data } = $props();
	// svelte-ignore state_referenced_locally (the catalog is prerendered)
	const { products, pkgs, clients } = catalog(data.uses);
	const itinerary = [
		{ id: 'top', art: valley, sky: '#e1ecf5' },
		{ id: 'szkolyjogi', art: studio, sky: '#e7f1f8' },
		{ id: 'fixtar', art: shop, sky: '#f8e5de' },
		{ id: 'zaur', art: mail, sky: '#071a37' }
	];
	const stops = itinerary.map((s) => ({ ...s, work: products.find((w) => w.id === s.id) }));
	const others = products.filter((w) => !stops.some((s) => w.id === s.id));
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

	let journey: HTMLDivElement;
	let stage: HTMLDivElement;
	let animated = $state(false);
	let moving = $state(false);
	let active = $state(0);
	let step = $state(0);
	let left = $state(false);
	let past = $state(false);

	// The landmarks keep the same coordinates in both modes. Normal scrolling, hash
	// links, browser history and Page Down all take the same route through the work.
	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)');
		let previous: number | undefined;
		let frame = 0;
		let settle: ReturnType<typeof setTimeout>;
		function paint() {
			frame = 0;
			const rect = journey.getBoundingClientRect();
			const unit = rect.height / stops.length;
			const y = Math.max(0, -rect.top);
			const end = stops.length - 1;
			const at = Math.min(end, y / unit);
			past = rect.bottom < unit - 2;
			const next = Math.min(end, Math.floor(at + (animated ? 0.55 : 0.1)));
			if (next !== active && previous !== undefined) moving = true;
			active = next;
			if (!animated) return;
			stage.style.setProperty('--progress', String(at / end));
			if (previous !== undefined && previous !== y) {
				left = previous > y;
				step = 1 + (Math.floor(y / 26) % 2);
				clearTimeout(settle);
				settle = setTimeout(() => (step = 0), 130);
			}
			previous = y;
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(paint);
		}
		function configure() {
			animated = motion.matches;
			previous = undefined;
			if (!animated) {
				stage.style.removeProperty('--progress');
				moving = false;
				step = 0;
			}
			paint();
		}
		configure();

		const resize = new ResizeObserver(schedule);
		resize.observe(journey);
		motion.addEventListener('change', configure);
		window.addEventListener('scroll', schedule, { passive: true });
		return () => {
			window.removeEventListener('scroll', schedule);
			motion.removeEventListener('change', configure);
			resize.disconnect();

			cancelAnimationFrame(frame);
			clearTimeout(settle);
		};
	});
</script>

<Head path="/" {title} {description} {ld} />
<svelte:head>
	<link rel="preload" href={valley} as="image" fetchpriority="high" />
</svelte:head>

<main id="main">
	<div
		class={['journey', { animated, moving }]}
		bind:this={journey}
		style:--count={stops.length}
		data-night={stops[active].id === 'zaur' || undefined}
		data-past={past || undefined}
	>
		<div class="landmark" id="work" tabindex="-1" style:--stop={1}></div>
		{#each stops as stop, i (stop.id)}
			<div class="landmark" id={stop.id} tabindex="-1" style:--stop={i}></div>
		{/each}
		<div class="stage" bind:this={stage}>
			{#each stops as stop, i (stop.id)}
				{@const w = stop.work}
				{@const night = stop.id === 'zaur'}
				{@const current = active === i}
				<section
					class={{ current, night, intro: !w }}
					style:--sky={stop.sky}
					style:--index={i}
					aria-labelledby="name-{stop.id}"
					inert={animated && !current}
				>
					<div class={['scene', { revealed: i <= active }]}>
						<img class="art" src={stop.art} alt="" width="1672" height="941" fetchpriority={i ? 'low' : 'high'} />
					</div>
					<div class="copy">
						{#if w}
							<h2 id="name-{stop.id}">{w.name}</h2>
							<p>{t('trail.' + w.id)}</p>
							<div class="actions">
								<a class="primary" href={w.demos?.[0].href ?? w.href}>
									{t(w.demos ? 'trail.demo' : 'trail.visit')}
									<Icon name="open" />
								</a>
								<Details {w} live={data.live} total={pkgs.length} />
							</div>
						{:else}
							<h1 id="name-top">Bartosz Dymet</h1>
							<p>{t('trail.who')}</p>
							<div class="actions">
								<a class="primary" href="mailto:bartek@zaur.app"><Icon name="letter" />{t('trail.contact')}</a>
								<a class="social" href={github}>GitHub <Icon name="open" /></a>
								<a class="social" href={linkedin}>LinkedIn <Icon name="open" /></a>
							</div>
						{/if}
					</div>
					{#if w}
						<a class="building" aria-hidden="true" href={w.demos?.[0].href ?? w.href} aria-label={t('work.open', { host: w.name })} tabindex="-1"
						></a>
					{/if}
					{#if !animated || current}
						<div class="walker">
							<Zaur step={animated ? step : 0} facingLeft={animated && left} />
						</div>
					{/if}
				</section>
			{/each}
		</div>
	</div>

	<section id="more" aria-labelledby="more-h">
		<div>
			<h2 id="more-h">{t('trail.more')}</h2>
			<ul>
				{#each others as w (w.id)}
					<li id={w.id}>
						<a href={w.href}>{w.name} <Icon name="open" /></a>
						<span>{w.kind}</span>
						<Details {w} live={data.live} total={pkgs.length} />
					</li>
				{/each}
			</ul>
			<nav aria-label={t('nav.sections')}>
				<a href={to('/packages')}>{t('nav.packages')} ({pkgs.length})</a>
				<a href={to('/clients')}>{t('nav.clients')} ({clients.length})</a>
				<a href={to('/templates')}>{t('nav.templates')}</a>
			</nav>
		</div>
		<aside>
			<img src={me} alt={t('intro.portrait')} width="80" height="80" loading="lazy" />
			<p>{t('intro.pitch', { products: products.length, packages: pkgs.length })}</p>
			<a href="#top">{t('trail.top')}</a>
		</aside>
	</section>
</main>

<style>
	main {
		color: var(--forest);
	}
	.journey {
		--height: max(100dvh, 34rem);
		--art-height: var(--height);
		--size: 80px;
		position: relative;
	}
	.landmark {
		position: absolute;
		top: calc(var(--stop) * 100% / var(--count));
		width: 1px;
		height: 1px;
		pointer-events: none;
		outline: none;
	}
	.stage,
	.stage section {
		position: relative;
	}
	.stage section {
		height: var(--height);
		overflow: clip;
		/* The static scenes use each stop's fixed position on the same rising trail. */
		--distance: var(--progress, calc(var(--index) / (var(--count) - 1)));
		--road: calc(var(--art-height) * (0.034 + 0.063 * var(--distance)));
	}
	.night {
		color: var(--cream);
	}
	.scene {
		position: absolute;
		inset: 0;
		background: var(--sky);
		pointer-events: none;
		overflow: hidden;
	}
	.art {
		position: absolute;
		height: var(--art-height);
		width: max(106%, var(--art-height) * 1.777);
		right: 0;
		bottom: 0;
	}
	/* Keep the sky clear behind the menu, including at the tree line. */
	.scene::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(var(--sky) 0%, transparent max(16%, 1.65 * var(--bar)));
	}
	.copy {
		position: absolute;
		top: 33%;
		translate: 0 -50%;
		left: var(--edge);
		width: 43%;
	}
	.intro .copy {
		width: 61%;
		top: 34%;
	}
	h1,
	h2 {
		font: 700 min(7vw, 11svh, 6rem)/1.04 var(--sans);
		letter-spacing: -0.025em;
		word-spacing: 0.045em;
		margin-left: -0.04em;
	}
	h1 {
		white-space: nowrap;
	}
	.copy p {
		max-width: min(100%, 36vw, 41ch);
		font-size: clamp(1.05rem, min(1.55vw, 2.7svh), 1.65rem);
		line-height: 1.42;
		margin-top: clamp(0.7rem, 2svh, 1.5rem);
		text-wrap: pretty;
	}
	.intro p {
		max-width: min(38vw, 43ch);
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
	.social :global(svg),
	li :global(svg) {
		width: 0.96em;
		height: 0.96em;
	}
	.social:hover {
		text-decoration: underline;
		text-decoration-thickness: 1px;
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
		background: #235758;
	}
	.night .primary {
		color: var(--forest);
		background: var(--cream);
	}
	.night .primary:hover {
		background: #ffdbc1;
	}
	.copy :focus-visible {
		outline-color: currentColor;
		outline-offset: 5px;
	}
	.primary:focus-visible {
		outline-color: var(--forest);
	}
	.night .primary:focus-visible {
		outline-color: var(--cream);
	}
	.building {
		position: absolute;
		right: 4%;
		bottom: calc(var(--road) * 1.5);
		width: 35%;
		height: calc(var(--art-height) * 0.52);
	}
	.walker {
		position: absolute;
		bottom: var(--road);
		left: calc(20% + var(--distance) * 27%);
		width: var(--size);
		translate: -50% 0;
		z-index: 1;
	}
	.walker::before {
		content: '';
		position: absolute;
		z-index: -1;
		bottom: 1%;
		left: 20%;
		width: 60%;
		height: 9%;
		border-radius: 50%;
		background: #241e1977;
		filter: blur(2px);
	}
	.animated {
		height: calc(var(--height) * var(--count));
	}
	.animated .stage {
		position: sticky;
		top: 0;
		height: var(--height);
		overflow: clip;
	}
	.animated .stage section {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.animated .stage .current {
		pointer-events: auto;
	}
	/* The next view dissolves over the previous one as the walking direction changes. */
	.animated .scene {
		opacity: 0;
	}
	.animated .scene.revealed {
		opacity: 1;
	}
	.animated.moving .scene {
		transition: opacity 0.48s ease-in-out;
	}
	.animated .art {
		transform: translateX(clamp(0%, calc((var(--index) + 1 - var(--distance) * (var(--count) - 1)) * 2.5%), 5%));
	}
	.animated .current .building {
		z-index: 1;
	}
	.animated .copy {
		z-index: 1;
		opacity: 0;
		visibility: hidden;
	}
	.animated .current .copy {
		opacity: 1;
		visibility: visible;
	}
	.animated .current .walker {
		z-index: 2;
	}
	.animated.moving .current .copy {
		animation: read 0.38s ease-out;
	}
	@keyframes read {
		0%,
		55% {
			opacity: 0;
			transform: translateY(0.5rem);
		}
	}

	#more {
		position: relative;
		display: grid;
		grid-template-columns: 2fr 1fr;
		gap: 8vw;
		padding: max(var(--bar), 7vw) var(--edge);
		background: var(--forest);
		color: var(--cream);
		scroll-margin-top: var(--bar);
	}
	#more :focus-visible {
		outline-color: currentColor;
	}
	#more h2 {
		font-size: clamp(2.5rem, 5vw, 5rem);
		margin-bottom: 0.45em;
	}
	li {
		display: grid;
		grid-template-columns: 1.2fr 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 0.7rem 0;
		border-top: 1px solid #faf9f43d;
		scroll-margin-top: var(--bar);
	}
	li:target {
		color: #ffaf69;
	}
	li a {
		display: flex;
		align-items: center;
		gap: 0.45em;
		font-size: clamp(1.2rem, 1.65vw, 1.8rem);
		min-height: 44px;
		text-decoration: none;
		font-weight: 700;
	}
	li a:hover {
		text-decoration: underline;
	}
	li span {
		font-size: 1rem;
	}
	#more nav {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid #faf9f43d;
	}
	#more nav a,
	aside a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 700;
	}
	aside {
		align-self: center;
	}
	aside p {
		margin: 1rem 0;
		font-size: clamp(1.15rem, 1.55vw, 2rem);
		line-height: 1.35;
	}

	@media (max-aspect-ratio: 4/3) {
		.journey {
			--art-height: min(89svh, 72vw);
		}
		.art {
			mask-image: linear-gradient(transparent, black 18%);
		}
		.copy,
		.intro .copy {
			top: 30%;
			width: 57%;
		}
		.copy p {
			max-width: 45vw;
			font-size: clamp(1.1rem, 2vw, 1.5rem);
		}
		.intro p {
			max-width: 48vw;
		}
	}
	@media (max-aspect-ratio: 1/1), (max-width: 760px) and (orientation: portrait) {
		.journey {
			--art-height: min(63svh, 126vw);
			--size: 60px;
		}
		.stage section {
			--road: calc(var(--art-height) * (0.13 + 0.024 * var(--distance)) - 6vw);
		}
		.art,
		.animated .art {
			width: calc(var(--art-height) * 1.777);
			transform: translateX(3%);
			mask-image: linear-gradient(transparent, black 23%);
		}
		.animated .art {
			transform: translateX(calc(5% - var(--distance) * 4%));
		}
		.intro .art,
		.animated .intro .art {
			transform: translateX(calc(8% - var(--distance) * 4%));
		}
		.copy,
		.intro .copy {
			top: calc(var(--bar) + 7svh);
			translate: 0;
			width: calc(100% - 2 * var(--edge));
		}
		h1,
		.copy h2 {
			font-size: min(12.6vw, 8.5svh, 5rem);
		}
		.copy p,
		.intro p {
			max-width: 36ch;
			font-size: clamp(1.05rem, 4.4vw, 1.4rem);
		}
		.actions {
			margin-top: 1.25rem;
			gap: 1.2rem;
		}
		.primary {
			padding: 0.82em 1.05em;
		}
		.walker {
			left: calc(24% + 13% * var(--distance));
		}
		.building {
			width: 60%;
			height: calc(var(--art-height) * 0.62);
		}
		#more {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 760px) {
		.actions {
			font-size: 0.94rem;
			gap: 1rem;
		}
		li {
			grid-template-columns: 1fr auto;
			row-gap: 0;
		}
		li span {
			grid-row: 2;
		}
		li :global(button.read) {
			grid-column: 2;
			grid-row: 1/3;
		}
		#more nav {
			gap: 1rem;
		}
	}
	@media (min-aspect-ratio: 2/1) {
		.journey {
			--art-height: min(54vw, 108dvh);
		}
		.copy {
			top: 33%;
		}
		.intro .copy {
			top: 32%;
		}
		.intro p,
		.copy p {
			max-width: 44ch;
		}
	}
	@media (orientation: landscape) and (max-width: 930px) {
		.copy {
			top: 34%;
		}
		.copy p {
			font-size: 1rem;
		}
		.actions {
			gap: 1rem;
		}
		.intro .copy {
			width: 65%;
		}
	}
	@media (max-width: 380px) {
		.actions {
			gap: 0.75rem;
			font-size: 0.875rem;
		}
		.primary {
			padding: 0.72em 0.55em;
		}
	}
	@media (max-height: 740px) and (orientation: portrait) {
		.journey {
			--art-height: 50svh;
		}
		.copy,
		.intro .copy {
			top: calc(var(--bar) + 3svh);
		}
		.copy p {
			font-size: 1rem;
		}
	}
	@media (max-height: 640px) and (orientation: landscape) {
		.journey {
			--height: max(100dvh, 24rem);
			--art-height: var(--height);
			--size: 60px;
		}
		.copy,
		.intro .copy {
			top: var(--bar);
			translate: 0;
			width: 65%;
		}
		.copy p,
		.intro p {
			font-size: 1rem;
			max-width: 43vw;
			margin-top: 0.5rem;
		}
		.actions {
			font-size: 0.9rem;
			gap: 1rem;
			margin-top: 0.85rem;
		}
		h1,
		.copy h2 {
			font-size: min(7vw, 4rem);
		}
		.walker {
			left: 30%;
		}
	}
	@media (max-height: 539px) and (orientation: landscape) {
		.journey {
			--height: max(100dvh, 20rem);
			--size: 60px;
		}
		.scene::after {
			background:
				linear-gradient(var(--sky), transparent 32%), linear-gradient(90deg, color-mix(in srgb, var(--sky) 90%, transparent) 5%, transparent 64%);
			mask-image: linear-gradient(black 63%, transparent 90%);
		}
		.copy,
		.intro .copy {
			top: calc(var(--bar) + 1.8svh);
		}
		.copy p,
		.intro p {
			max-width: 53vw;
			margin-top: 0.45rem;
			font-size: 0.96rem;
			line-height: 1.32;
		}
		h1,
		.copy h2 {
			font-size: min(7vw, 11svh);
		}
		.actions {
			margin-top: 0.65rem;
		}
	}
	@media (max-height: 420px) and (orientation: landscape) {
		.walker {
			left: 19%;
		}
		.stage section {
			--road: calc(var(--art-height) * (0.045 + 0.015 * var(--distance)));
		}
	}
</style>
