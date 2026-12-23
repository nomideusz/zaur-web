<script lang="ts">
	import { LocaleSwitcher } from '@nomideusz/svelte-i18n';
	import { to, type Work } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import { routing, short } from '#lib/i18n-routing';
	import { palette } from '#lib/Palette.svelte';
	import { here } from '#lib/trail/here.svelte';
	import Icon from './Icon.svelte';

	let { path, home, products }: { path: string; home: boolean; products: Work[] } = $props();
	let menu: HTMLDivElement;
	let projects: HTMLButtonElement;
	// Over the scenery the bar is only its words; on the page below it stands on cream.
	let scrolled = $state(0);
	let height = $state(0);
	// Solid as soon as words can pass beneath it. On the trail none do: its pictures stay.
	const past = $derived(!home && scrolled > height * 0.1);
	const pages = [
		['/packages', 'nav.packages'],
		['/clients', 'nav.clients']
	];
	/** The switcher takes the address along to the other language, so it has to name the stop. */
	const mark = () => {
		if (here.stop) history.replaceState(history.state, '', `#${here.stop}`);
	};
	/** Tab leads out of the menu to what lies under it. */
	const leave = ({ relatedTarget: to }: FocusEvent) => {
		if (to instanceof Node && to !== projects && !menu.contains(to)) menu.hidePopover();
	};
</script>

<svelte:window bind:scrollY={scrolled} bind:innerHeight={height} />

<a class="skip" href="#main">{t('nav.skip')}</a>
<header class={{ home, past }}>
	<a class="mark" href={home ? '#top' : to('/')}><Icon name="heart" />zaur.app</a>
	<nav aria-label={t('nav.sections')}>
		<button class="projects" type="button" bind:this={projects} popovertarget="projects" aria-label={t('trail.projects')}>
			<span>{t('trail.projects')} <Icon name="chevron" /></span>
			<i><Icon name="menu" /></i>
		</button>
		{#each pages as [href, label] (href)}
			<a href={to(href)} aria-current={path === href ? 'page' : undefined}>{t(label)}</a>
		{/each}
		<div id="projects" popover bind:this={menu} onfocusout={leave}>
			{#each products as w (w.id)}
				<!-- The name leads to its place on the trail, the arrow straight to the thing itself. -->
				<div class="row">
					<a href="{to('/')}#{w.id}" onclick={() => menu.hidePopover()}>{w.name} <small>{w.kind}</small></a>
					<a class="out" href={w.demos?.[0].href ?? w.href} aria-label="{w.name}, {t(w.demos || w.demo ? 'trail.demo' : 'trail.visit')}"><Icon name="open" /></a>
				</div>
			{/each}
			<div class="mobile">
				{#each pages as [href, label] (href)}
					<a href={to(href)} onclick={() => menu.hidePopover()}>{t(label)}</a>
				{/each}
				<a href="mailto:bartek@zaur.app">bartek@zaur.app</a>
			</div>
		</div>
	</nav>
	<button
		type="button"
		class="search"
		aria-label={i18n.t('nav.search')}
		title={i18n.t('nav.search') + ' (/)'}
		onclick={() => (palette.open = true)}
	>
		<Icon name="search" />
	</button>
	<span class="lang" onchangecapture={mark}>
		<LocaleSwitcher {i18n} {routing} labels={short} label={t('nav.language')} />
		<Icon name="chevron" />
	</span>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		gap: clamp(1rem, 2.4vw, 3rem);
		position: fixed;
		top: 0;
		width: 100%;
		z-index: 4;
		height: var(--bar);
		padding-inline: var(--edge);
		color: var(--forest);
		font-size: clamp(1rem, 1.12vw, 1.2rem);
		font-weight: 500;
	}
	/* The cream slides in behind the words, never over them. */
	header::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		border-bottom: 1px solid var(--line);
		background: var(--cream);
		opacity: 0;
		transition: opacity 0.25s;
	}
	.past::before {
		opacity: 1;
	}
	header,
	.home > * {
		transition: color 0.35s;
	}
	/* Every page beside the trail begins under a dark sky too. */
	header:not(.home, .past),
	:global(body:has([data-night])) .home .mark,
	:global(body:has([data-night-east])) .home > :not(.mark) {
		color: var(--cream);
	}
	.mark {
		display: flex;
		align-items: center;
		gap: 0.3em;
		margin-right: auto;
		font: 700 clamp(1.42rem, 1.85vw, 2.1rem)/1 var(--sans);
		letter-spacing: -0.022em;
	}
	.mark :global(svg) {
		width: 1em;
		height: 1em;
	}
	nav {
		display: flex;
		align-items: center;
		gap: clamp(1.5rem, 2.6vw, 3rem);
	}
	a {
		text-decoration: none;
	}
	button {
		color: inherit;
		border: 0;
		background: none;
		padding: 0;
		cursor: pointer;
	}
	a,
	button {
		min-height: 44px;
		display: flex;
		align-items: center;
	}
	a:not(.mark):hover,
	button:hover,
	a[aria-current] {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.3em;
	}
	.projects span,
	.lang {
		display: flex;
		align-items: center;
		gap: 0.54em;
	}
	.projects i,
	.mobile {
		display: none;
	}
	.projects span :global(svg),
	.lang :global(svg) {
		font-size: 0.88em;
	}
	.search {
		font-size: 1.13em;
		padding-left: clamp(1rem, 2.4vw, 3rem);
		position: relative;
	}
	.search::before {
		content: '';
		position: absolute;
		left: 0;
		height: 1.2em;
		width: 1px;
		background: currentColor;
		opacity: 0.36;
	}
	.search:hover {
		opacity: 0.68;
	}
	.lang {
		position: relative;
		--asini-font-sans: inherit;
		/* The switcher's own focus ring. */
		--asini-accent: currentColor;
	}
	.lang :global(select) {
		appearance: none;
		background: none;
		padding: 0 1.2em 0 0;
		border: 0;
		font: inherit;
		color: inherit;
		min-height: 44px;
		cursor: pointer;
	}
	.lang :global(svg) {
		position: absolute;
		right: 0;
		pointer-events: none;
	}
	.lang :global(option) {
		color: var(--forest);
		background: var(--cream);
	}
	#projects {
		position: fixed;
		inset: calc(var(--bar) - 6px) var(--edge) auto auto;
		background: var(--cream);
		color: var(--forest);
		padding: 0.6rem;
		border: none;
		border-radius: var(--round);
		box-shadow: 0 10px 40px rgb(11 34 39 / 18%);
		margin: 0;
		width: min(26rem, 100vw - 2 * var(--edge));
		max-height: calc(100dvh - var(--bar) - 1rem);
		overscroll-behavior: contain;
	}
	#projects a {
		gap: 1em;
		justify-content: space-between;
		line-height: 1.12;
		padding: 0.65rem 0.8rem;
		border-radius: var(--nook);
	}
	.row {
		display: flex;
	}
	#projects .row > :first-child {
		flex: 1;
		gap: 0.75em;
		padding-right: 0.3rem;
		white-space: nowrap;
	}
	.row small {
		white-space: normal;
		text-wrap: balance;
	}
	#projects .out {
		justify-content: center;
		min-width: 44px;
		padding: 0;
	}
	#projects a:hover {
		background: var(--mist);
	}
	small {
		font-size: 0.85rem;
		font-weight: 500;
		text-align: right;
	}
	.skip {
		position: fixed;
		z-index: 5;
		left: 1rem;
		top: 1rem;
		padding: 0.75rem;
		background: var(--cream);
		transform: translateY(-200%);
	}
	.skip:focus {
		transform: none;
	}
	@media (scripting: none) {
		.search,
		.lang {
			display: none;
		}
	}
	header :focus-visible {
		outline-color: currentColor;
	}
	@media (max-width: 760px), (max-width: 40rem) {
		nav {
			order: 1;
		}
		nav > a,
		.projects span,
		.search::before {
			display: none;
		}
		.search {
			padding: 0;
			justify-content: center;
			width: 44px;
		}
		.projects i {
			display: flex;
			font-size: 1.25rem;
		}
		.projects {
			width: 44px;
			justify-content: flex-end;
		}
		.mobile {
			display: block;
			border-top: 1px solid var(--line);
			margin-top: 0.4rem;
		}
		header {
			gap: 0.5rem;
			/* The menu is drawn last here, and Tab gets to it last. */
			reading-flow: flex-visual;
		}
	}
	/* A phone with its text set very large: the heart alone stands for the name. */
	@media (max-width: 18rem) {
		.mark {
			font-size: 0;
		}
		.mark :global(svg) {
			width: 1.6rem;
			height: 1.6rem;
		}
	}
	@media (scripting: none) {
		header:not(.home) {
			position: absolute;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		header::before {
			transition: none;
		}
	}
	@media (prefers-reduced-motion: reduce), (max-height: 539px), (scripting: none) {
		.home {
			background: var(--cream);
		}
		.home > * {
			transition: none;
		}
		:global(body:has([data-night])) .home {
			background: var(--forest);
		}
	}
</style>
