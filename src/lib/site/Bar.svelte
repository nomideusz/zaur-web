<script lang="ts">
	import { LocaleSwitcher } from '@nomideusz/svelte-i18n';
	import { to, type Work } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import { routing, short } from '#lib/i18n-routing';
	import { palette } from '#lib/Palette.svelte';
	import { solved } from '#lib/play/solved.svelte';

	// On the homepage the products are eight squares, each a link to its toy, filled once
	// it is played to the end. A phone has no room to name them, so there they are one
	// button that says where you are and opens the list. The other pages have one tab back.
	let { path, products }: { path: string; products: Work[] } = $props();

	const home = $derived(path === '/');
	const played = $derived(products.filter((w) => solved[w.id]).length);
	// The templates are marginal work: the end of the homepage leads to them, and only
	// their own page names them up here.
	const pages = $derived([
		['/packages', 'nav.packages'],
		['/clients', 'nav.clients'],
		...(path === '/templates' ? [['/templates', 'nav.templates']] : [])
	]);

	let current = $state('');
	const here = $derived(products.find((w) => w.id === current)?.name ?? t('play.heading'));
	let menu = $state<HTMLElement>();
	const shut = () => menu?.hidePopover();
	$effect(() => {
		if (!home) return;
		// Whichever product holds the middle of the screen.
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) current = e.target.id;
					else if (current === e.target.id) current = '';
				}
			},
			{ rootMargin: '-50% 0px -50% 0px' }
		);
		for (const w of products) {
			const el = document.getElementById(w.id);
			if (el) io.observe(el);
		}
		return () => io.disconnect();
	});
</script>

<a class="skip" href="#main">{t('nav.skip')}</a>
{#if home}<a class="skip" href="#work">{t('nav.skipToys')}</a>{/if}
<header class="bar" class:home>
	<a class="mark" href={home ? '#top' : to('/')}>Bartosz Dymet</a>
	{#if home}
		<nav class="score" aria-label={t('play.heading')}>
			<ul>
				{#each products as w (w.id)}
					<li>
						<a href="#{w.id}" class:done={solved[w.id]} aria-current={current === w.id ? 'location' : undefined} title={w.name}>
							<span class="sr">{solved[w.id] ? t('play.square', { name: w.name }) : w.name}</span>
						</a>
					</li>
				{/each}
			</ul>
			<p aria-hidden="true">{played}/{products.length}</p>
		</nav>
		<button type="button" class="where" popovertarget="toys">
			<span class="squares" aria-hidden="true">{#each products as w (w.id)}<i class:done={solved[w.id]} class:now={current === w.id}></i>{/each}</span>
			<b>{here}</b>
			<span>{played}/{products.length}</span>
		</button>
		<nav class="menu" id="toys" popover bind:this={menu} aria-label={t('play.heading')}>
			<ul>
				{#each products as w (w.id)}
					<li><a href="#{w.id}" onclick={shut} aria-label={solved[w.id] ? t('play.square', { name: w.name }) : undefined} aria-current={current === w.id ? 'location' : undefined}><i class:done={solved[w.id]} aria-hidden="true"></i>{w.name}</a></li>
				{/each}
			</ul>
			<ul class="pages">
				{#each pages as [href, label] (href)}<li><a href={to(href)}>{t(label)}</a></li>{/each}
			</ul>
		</nav>
	{/if}
	<nav class="tabs" aria-label={t('nav.sections')}>
		{#if !home}<a href="{to('/')}#work">{t('nav.work')}</a>{/if}
		{#each pages as [href, label] (href)}
			<a href={to(href)} aria-current={path === href ? 'page' : undefined}>{t(label)}</a>
		{/each}
	</nav>
	<a class="mail" href="mailto:bartek@zaur.app">bartek@zaur.app</a>
	<!-- i18n.t, not t: it stays readable while the page shows its keys. -->
	<button type="button" class="tool" aria-label={i18n.t('nav.search')} onclick={() => (palette.open = true)}>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5.5 5.5" /></svg>
		<span class="tool-label">{i18n.t('nav.search')}</span>
		<kbd aria-hidden="true">/</kbd>
	</button>
	<!-- The language switch is @nomideusz/svelte-i18n's own component: it writes
	     the locale cookie and moves to the same page under the new prefix. -->
	<span class="lang"><LocaleSwitcher {i18n} {routing} labels={short} label={t('nav.language')} /></span>
</header>

<style>
	/* Set in vw like the poster under it, but no track is ever narrower than what it
	   holds: on small laptops the vw tracks would squeeze the tabs below 13px. */
	.bar {
		position: sticky;
		top: 0;
		z-index: 3;
		display: flex;
		align-items: stretch;
		height: var(--bar);
		background: var(--ink);
		color: var(--paper);
	}
	.mark {
		flex: 1 1 auto;
		align-self: center;
		padding: 0 1.39vw;
		font-weight: 800;
		font-size: 2.24vw;
		letter-spacing: -0.01em;
		line-height: 1;
		text-decoration: none;
		white-space: nowrap;
	}
	.score {
		display: flex;
		align-items: center;
		gap: 0.6vw;
		padding: 0 1vw;
		border-left: var(--rule) solid var(--bar-rule);
		font-weight: 700;
		font-size: max(13px, 1.2vw);
		font-variant-numeric: tabular-nums;
	}
	.score ul {
		display: flex;
		height: 100%;
	}
	/* The square is small, its link is as tall as the bar. */
	.score a {
		display: grid;
		place-items: center;
		height: 100%;
		min-width: 24px;
		padding: 0 max(2px, 0.18vw);
	}
	.score a::before {
		content: '';
		width: max(14px, 1.25vw);
		aspect-ratio: 1;
		border: var(--rule) solid var(--paper);
	}
	.score a[aria-current]::before {
		border-color: var(--orange);
	}
	.score .done::before {
		border-color: var(--orange);
		background: var(--orange);
	}
	.score .done[aria-current]::before {
		border-color: var(--paper);
	}
	.score a:hover::before {
		background: var(--paper);
	}
	.tabs {
		display: flex;
	}
	.tabs a,
	.mail {
		display: grid;
		place-items: center;
		padding: 0 1.5vw;
		border-left: var(--rule) solid var(--bar-rule);
		font-size: max(13px, 1.2vw);
		text-decoration: none;
		white-space: nowrap;
	}
	.tabs a[aria-current] {
		text-decoration: underline;
		text-decoration-color: var(--orange);
		text-decoration-thickness: var(--rule);
		text-underline-offset: 0.3em;
	}
	.where,
	.menu {
		display: none;
	}
	.bar a:hover,
	.tool:hover {
		color: var(--orange);
	}
	.tool {
		display: flex;
		align-items: center;
		gap: 0.5em;
		padding: 0 0.9vw;
		border: 0;
		border-left: var(--rule) solid var(--bar-rule);
		background: none;
		color: inherit;
		font-size: max(13px, 1.2vw);
		white-space: nowrap;
		cursor: pointer;
	}
	.tool svg {
		display: none;
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: square;
	}
	.tool kbd {
		display: grid;
		place-items: center;
		min-width: 1.5em;
		height: 1.5em;
		border: var(--rule) solid currentColor;
		border-radius: 3px;
		font: inherit;
		font-weight: 700;
		line-height: 1;
	}
	/* LocaleSwitcher is styled through its own custom properties: black on the
	   bar, square like everything else on the poster. */
	.lang {
		display: grid;
		place-items: center;
		padding: 0 1vw;
		border-left: var(--rule) solid var(--bar-rule);
		--asini-font-sans: inherit;
		--asini-surface: var(--ink);
		--asini-text: var(--paper);
		--asini-border: var(--bar-rule);
		--asini-border-strong: var(--orange);
		--asini-accent: var(--orange);
		--asini-radius-sm: 0;
	}
	.lang :global(select) {
		font-size: max(13px, 1.2vw);
		font-weight: 700;
	}
	.bar :focus-visible {
		outline-color: var(--orange);
		outline-offset: -3px;
	}
	.skip {
		position: absolute;
		top: 0.5rem;
		left: 0.5rem;
		z-index: 4;
		padding: 0.5rem 0.9rem;
		background: var(--paper);
		font-weight: 700;
		translate: 0 -200%;
	}
	.skip:focus {
		translate: none;
	}
	/* The address is in the poster's intro and closes every page: it is the first to
	   give way when the bar runs short. */
	@media (max-width: 1100px) {
		.mail {
			display: none;
		}
	}

	@media (max-width: 900px) {
		/* The name, the address and the language are in the intro below. */
		.mail,
		.tool-label,
		.tool kbd,
		.home .mark,
		.home .tabs,
		.home .lang {
			display: none;
		}
		.mark {
			display: none;
		}
		.lang {
			display: none;
		}
		.tool {
			flex: none;
			justify-content: center;
			width: 2.75rem;
			padding: 0;
		}
		.tool svg {
			display: block;
		}
		.score {
			display: none;
		}
		.where {
			flex: 1;
			min-width: 0;
			display: grid;
			grid-template-columns: auto minmax(0, 1fr) auto;
			align-items: center;
			gap: 0.7rem;
			padding: 0 1rem;
			border: 0;
			background: none;
			color: inherit;
			font-size: 0.9375rem;
			font-variant-numeric: tabular-nums;
			text-align: left;
			cursor: pointer;
		}
		.where b {
			overflow: hidden;
			font-weight: 700;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		.squares {
			display: grid;
			grid-template-columns: repeat(4, 0.625rem);
			gap: 3px;
		}
		.where i,
		.menu i {
			display: block;
			aspect-ratio: 1;
			border: 1px solid var(--paper);
		}
		.where .now {
			background: var(--paper);
		}
		.where .done,
		.menu .done {
			border-color: var(--orange);
			background: var(--orange);
		}
		.where .done.now {
			outline: 1px solid var(--paper);
		}
		/* The toys by name, hung from the bar. */
		.menu:popover-open {
			display: block;
			position: fixed;
			inset: var(--bar) 0 auto;
			width: 100%;
			max-height: calc(100dvh - var(--bar));
			margin: 0;
			padding: 0;
			border: 0;
			border-block: var(--rule) solid var(--bar-rule);
			background: var(--ink);
			color: var(--paper);
			overflow-y: auto;
		}
		.menu a {
			display: flex;
			align-items: center;
			gap: 0.9rem;
			min-height: 3rem;
			padding: 0 1rem;
			font-weight: 800;
			font-size: 1.375rem;
			letter-spacing: -0.03em;
			text-decoration: none;
		}
		.menu li + li {
			border-top: 1px solid var(--bar-rule);
		}
		.menu i {
			width: 0.875rem;
			border-width: var(--rule);
		}
		.menu a[aria-current] {
			color: var(--orange);
		}
		.pages {
			display: grid;
			grid-template-columns: 1fr 1fr;
			border-top: var(--rule) solid var(--bar-rule);
		}
		.pages li + li {
			border-top: 0;
			border-left: 1px solid var(--bar-rule);
		}
		.pages a {
			font-weight: 700;
			font-size: 1rem;
			letter-spacing: 0;
		}
		.tabs {
			flex: 1;
		}
		.tabs a {
			flex: 1 1 0;
			min-width: 0;
			padding: 0 0.25rem;
			font-size: 0.8125rem;
			line-height: 1.1;
			text-align: center;
			/* A label wider than a phone's tab: let <html lang> hyphenate it. */
			white-space: normal;
			hyphens: auto;
			overflow-wrap: break-word;
		}
		.tabs a:first-child {
			border-left: 0;
		}
	}
</style>
