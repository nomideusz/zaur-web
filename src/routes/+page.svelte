<script lang="ts">
	// The homepage: the poster, then a screen for each product with a toy of the problem
	// it had to solve (lib/play), one package to try, and the way to everything else.
	import { intlLocale, LocaleSwitcher } from '@nomideusz/svelte-i18n';
	import type { Component } from 'svelte';
	import { catalog, github, host, linkedin, origin, to } from '#lib/catalog';
	import Darkroom from '#lib/Darkroom.svelte';
	import { i18n, t } from '#lib/i18n';
	import { routing, short } from '#lib/i18n-routing';
	import me from '#lib/me.webp';
	import type { Place } from '#lib/places';
	import { phoneFor } from '#lib/plates';
	import Higher from '#lib/play/Higher.svelte';
	import Points from '#lib/play/Points.svelte';
	import Quote from '#lib/play/Quote.svelte';
	import Reader from '#lib/play/Reader.svelte';
	import Ruin from '#lib/play/Ruin.svelte';
	import Screen from '#lib/play/Screen.svelte';
	import Shop from '#lib/play/Shop.svelte';
	import { solved } from '#lib/play/solved.svelte';
	import Sorter from '#lib/play/Sorter.svelte';
	import Vault from '#lib/play/Vault.svelte';
	import Head from '#lib/site/Head.svelte';
	import Still from '#lib/site/Still.svelte';
	import Sky from '#lib/Sky.svelte';
	import { npmVersions } from '#lib/versions.svelte';

	let { data } = $props();

	// The layout set the language before this page rendered, and a switch reloads
	// the page, so every text below is read once, in the right language.
	const locale = i18n.locale;
	const intl = intlLocale(locale);
	const num = (x: number) => x.toLocaleString(intl);

	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const { products, pkgs, clients, usedLine, npmOf, linksOf } = catalog(data.uses);
	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const version = npmVersions(data.versions, ['svelte-geometrize', 'svelte-media']);
	const leads = products.filter((w) => w.panels);

	// Each product's field, the side its name stands on, and the name's width in ems, which
	// sets it as wide as its column. Kruk is set looser, or its r runs into its u, and its toy
	// takes the prices, so it is placed by hand.
	type Look = { field: 'ground' | 'orange' | 'lilac' | 'ink'; side: 'top' | 'left' | 'right'; em: number; track?: number; toy?: Component };
	const looks: Record<string, Look> = {
		szkolyjogi: { field: 'ground', side: 'top', em: 4.95, toy: Ruin },
		fixtar: { field: 'orange', side: 'left', em: 2.67, toy: Shop },
		zaur: { field: 'lilac', side: 'right', em: 2.09, toy: Sorter },
		jobs: { field: 'ink', side: 'left', em: 2.17, toy: Vault },
		kino: { field: 'ground', side: 'right', em: 2.04, toy: Reader },
		kompi: { field: 'orange', side: 'left', em: 2.82, toy: Points },
		festivals: { field: 'lilac', side: 'top', em: 7.47, toy: Quote },
		kruk: { field: 'ground', side: 'right', em: 2.27, track: -0.01 }
	};
	const missed = $derived(products.filter((w) => !solved[w.id]));
	/** The first toy after this one that is still to play, going round. */
	const after = (i: number) => [...products.slice(i + 1), ...products.slice(0, i)].find((w) => !solved[w.id]);

	let skyPlace = $state<Place>('krakow');

	const title = t('meta.title');
	const description = t('meta.description');
	const url = `${origin}${to('/')}`;
	const ld = {
		'@context': 'https://schema.org',
		'@graph': [
			{ '@type': 'ProfilePage', '@id': `${url}#page`, url, name: title, description, inLanguage: locale, mainEntity: { '@id': `${origin}/#me` } },
			{
				'@type': 'Person',
				'@id': `${origin}/#me`,
				name: 'Bartosz Dymet',
				jobTitle: t('meta.jobTitle'),
				url: `${origin}/`,
				email: 'bartek@zaur.app',
				address: { '@type': 'PostalAddress', addressLocality: 'Kraków', addressCountry: 'PL' },
				knowsAbout: ['Svelte', 'SvelteKit', 'TypeScript', 'Node.js', 'PostgreSQL', 'JMAP', 'OpenID Connect', 'Web accessibility', 'Web performance'],
				knowsLanguage: ['pl', 'en'],
				sameAs: [github, linkedin, 'https://www.npmjs.com/~nomideusz']
			}
		]
	};
</script>

<Head path="/" {title} {description} {ld} />

<main id="main">
	<div class="poster" id="top" style:--leads={leads.length} style:--rows={products.length - leads.length}>
		<nav class="programme" aria-label={t('nav.products')}>
			<ul>
				{#each products as w (w.id)}
					<li class:lead={w.panels}>
						<a class="row" href="#{w.id}"><span class="name">{w.name}</span><span class="ver">{w.kind}</span></a>
						<a class="out" href={w.href} aria-label={t('work.open', { host: host(w.href) })}>{host(w.href)} ↗</a>
					</li>
				{/each}
			</ul>
		</nav>
		<div class="intro">
			<section class="who" aria-labelledby="who">
				<h1 id="who">Bartosz Dymet</h1>
				<img class="me" src={me} alt={t('intro.portrait')} width="480" height="480" />
				<p class="role">{t('intro.role').replaceAll(' · ', '\u00a0· ')}</p>
				<p class="pitch">
					{t('intro.pitch', { products: num(products.length), packages: num(pkgs.length) })}
				</p>
			</section>
			<p class="links">
				<a class="phone" href="mailto:bartek@zaur.app">bartek@zaur.app</a>
				<a href={github}>GitHub</a>
				<a href={linkedin}>LinkedIn</a>
				<span class="intro-lang"><LocaleSwitcher {i18n} {routing} labels={short} label={t('nav.language')} /></span>
			</p>
			<Sky href="https://radiobartek.com" bind:place={skyPlace} />
		</div>
	</div>

	<section id="work" aria-labelledby="work-h">
		<div class="strip"><h2 id="work-h">{t('play.heading')} <span>· {products.length}</span></h2><p>{t('play.invite')}</p></div>
		<p class="lede">{t('play.lede')}</p>
	</section>

	{#each products as w, i (w.id)}
		{@const { toy: Toy, ...look } = looks[w.id]}
		<Screen {w} next={after(i)} {...look} live={data.live} total={pkgs.length}>
			{#if Toy}<Toy />{:else}<Higher medians={data.medians} />{/if}
		</Screen>
	{/each}

	<section class="packages" id="packages" aria-labelledby="packages-h">
		<div class="strip"><h2 id="packages-h">{t('packages.heading')} <span>· {pkgs.length}</span></h2></div>
		<p class="lede">{t('packages.lede')} <a href={to('/packages')}>{t('packages.all', { n: pkgs.length })}</a></p>
		<Darkroom solo locale={intl} {version} {npmOf} {linksOf} usedIn={usedLine} />
	</section>

	<section id="clients" aria-labelledby="clients-h">
		<div class="strip"><h2 id="clients-h">{t('clients.heading')} <span>· {clients.length}</span></h2></div>
		<ul class="pictures">
			{#each clients as c (c.id)}
				<li>
					<a href="{to('/clients')}#{c.id}"><div class="frame"><Still src={phoneFor(c.id) ?? c.img!} top /></div><span>{c.name}</span></a>
				</li>
			{/each}
		</ul>
	</section>

	<section class="end" id="more" class:all={!missed.length} aria-label={t('end.more')}>
		<p class="score" role="status">
			{#if !missed.length}{t('end.all')}
			{:else if missed.length === products.length}{t('end.none')}
			{:else}{t('end.some', { n: products.length - missed.length, total: products.length })}
				{#each missed as w (w.id)}<a href="#{w.id}">{w.name}</a>{' '}{/each}
			{/if}
		</p>
		<ul>
			<li><a href={to('/packages')}>{t('nav.packages')} {num(pkgs.length)}</a></li>
			<li><a href={to('/clients')}>{t('nav.clients')} {num(clients.length)}</a></li>
			<li class="small"><a href={to('/templates')}>{t('nav.templates')}</a></li>
		</ul>
	</section>
</main>

<style>
	main {
		--band: calc(max(2.5rem, 5.4vw) + 2.7vw);
	}
	/* The band's one line, on the heading's own. */
	#work .strip {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 2vw;
	}
	#work .strip p {
		font-weight: 700;
		font-size: max(1.125rem, 1.7vw);
		line-height: 1.2;
	}
	/* Two products lead the programme: their rows take 58% of the screen under the
	   bar, the others share the rest, so the sheet fills the first view whatever its
	   shape but for the band under it, which says there is something to play. The rows
	   grow with a tall window and stop shrinking at a floor; --u, the
	   column's unit, is 1vw until the column (the intro, the sky's board and its
	   smallest window: under 52u, French wrapping most) is taller than that screen. */
	.poster {
		--sheet: calc(100svh - var(--bar) - var(--rule-heavy) - var(--band));
		--lead: max(10vw, var(--sheet) * 0.58 / var(--leads));
		--row: max(2.9rem, 3.4vw, var(--sheet) * 0.42 / var(--rows));
		--u: min(1vw, var(--sheet) / 52);
		display: grid;
		grid-template-columns: 63.42vw 1fr;
		border-bottom: var(--rule-heavy) solid var(--ink);
	}

	/* The programme: product names as the poster. */
	.programme {
		display: flex;
		isolation: isolate;
		background: var(--orange);
		border-right: var(--rule-heavy) solid var(--ink);
	}
	.programme ul {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.programme li {
		position: relative;
		flex: 1 0 var(--row);
		display: flex;
	}
	.programme .lead {
		flex: 3 0 var(--lead);
	}
	.programme li + li .row {
		border-top: var(--rule) solid var(--orange-rule);
	}
	.programme .lead + li:not(.lead) .row {
		border-top-color: var(--ink);
	}
	/* Name, kind, address: three columns, like a timetable. */
	.row {
		flex: 1;
		display: grid;
		grid-template-columns: 27.5vw minmax(0, 1fr);
		align-items: end;
		padding: 0 17vw 0 1.39vw;
		text-decoration: none;
	}
	.name {
		font-weight: 700;
		font-size: min(3.3vw, var(--row) * 0.72);
		line-height: 1;
		letter-spacing: -0.03em;
		/* Descenders cross the rule below, as on the poster, and stay whole when the
		   row under them lights; that row keeps the pointer there. */
		translate: 0 0.1em;
		z-index: 1;
		pointer-events: none;
	}
	.ver,
	.out {
		font-size: max(0.8125rem, 1.15vw);
		line-height: 1.25;
	}
	.ver {
		padding-bottom: 0.55vw;
	}
	.programme li:hover .row,
	.programme li:focus-within .row {
		background: var(--orange-lit);
		box-shadow: inset 0 calc(-1 * var(--rule)) var(--paper);
	}
	/* The address lies on top of the row's link rather than inside it: a link
	   can't hold a link. */
	.out {
		position: absolute;
		right: 1.39vw;
		bottom: 0.55vw;
		/* A target taller than its line, which stays where it was. */
		padding: 0.3rem 0.3em;
		margin: -0.3rem -0.3em -0.3rem 0;
		font-weight: 700;
		white-space: nowrap;
	}
	.out:hover {
		background: var(--ink);
		color: var(--paper);
	}
	/* A lead is a billing of its own: kind and address across the top, and the
	   name as large as the row holds, sitting on the rule. */
	.lead .row {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		padding: 1vw 1.39vw 0;
	}
	.lead .ver {
		grid-row: 1;
		align-self: start;
		max-width: 38vw;
		padding: 0;
	}
	.lead .name {
		grid-row: 2;
		font-weight: 800;
		font-size: min(11.2vw, var(--lead) * 0.72);
		letter-spacing: -0.03em;
		line-height: 0.82;
		translate: -0.05em 0.04em;
		white-space: nowrap;
	}
	.lead .out {
		top: 1vw;
		bottom: auto;
	}
	/* Under a lead the line above hangs lower, clear of that name's descenders. */
	.lead + .lead .row {
		padding-top: calc(var(--lead) * 0.16);
	}
	.lead + .lead .out {
		top: calc(var(--lead) * 0.16);
	}
	.lead :is(.ver, .out) {
		font-size: max(0.875rem, 1.53vw);
	}
	.programme li:hover :is(.name, .ver, .out:not(:hover)),
	.programme li:focus-within :is(.name, .ver, .out:not(:hover)) {
		color: var(--paper);
	}
	/* Focus is drawn inside the row, so it reads apart from the light. */
	.row:focus-visible,
	.out:focus-visible {
		outline-color: var(--paper);
		outline-offset: -6px;
	}
	.out:focus-visible {
		outline-offset: 0;
	}

	/* The intro: who, in the column beside the products; the sky takes the rest. */
	.intro {
		display: flex;
		flex-direction: column;
		background: var(--lilac);
	}
	/* Name across the top; the portrait sits beside role and pitch. */
	.who {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: calc(1.2 * var(--u));
	}
	.who h1 {
		grid-column: 1 / -1;
	}
	.me {
		grid-column: 2;
		grid-row: 2 / span 2;
		width: calc(7.5 * var(--u));
		height: auto;
		margin-top: calc(0.8 * var(--u));
		border: var(--rule) solid var(--ink);
	}
	.intro h1 {
		font-weight: 800;
		font-size: calc(3.7 * var(--u));
		line-height: 0.95;
		letter-spacing: -0.035em;
	}
	.role {
		text-wrap: balance;
		margin-top: calc(0.8 * var(--u));
		font-weight: 700;
		font-size: max(14px, calc(1.3 * var(--u)));
	}
	.pitch {
		max-width: 44ch;
		margin-top: calc(1.5 * var(--u));
		font-size: max(1rem, calc(1.35 * var(--u)));
		line-height: 1.35;
	}
	.links {
		display: flex;
		flex-wrap: wrap;
		gap: calc(0.4 * var(--u)) calc(1.6 * var(--u));
		margin-top: calc(1.3 * var(--u));
		font-size: max(0.9375rem, calc(1.1 * var(--u)));
	}
	.links .phone {
		display: none;
	}

	.intro-lang {
		display: none;
		--asini-font-sans: inherit;
		margin-inline-start: auto;
		--asini-surface: var(--lilac);
		--asini-text: var(--ink);
		--asini-border: var(--ink);
		--asini-border-strong: var(--ink);
		--asini-accent: var(--ink);
		--asini-radius-sm: 3px;
	}
	@media (min-width: 901px) {
		/* The bar names me on the sheet, so the column opens on what I do. The heading
		   stays for readers that skim by headings; at 900 and below it shows, as the
		   bar drops the name. */
		.who h1 {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.me {
			grid-row: 1 / span 2;
			margin-top: 0;
		}
		.role {
			margin-top: 0;
		}
		.who {
			padding: calc(2 * var(--u)) calc(1.6 * var(--u)) 0;
		}
		.intro .links {
			padding: 0 calc(1.6 * var(--u)) calc(1.3 * var(--u));
		}
	}

	.packages {
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
	/* One row of client work, as each site stands on a phone: a tall frame keeps its
	   headline whole. The pictures lead to the page that says what each is. */
	.pictures {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
	.pictures li + li {
		border-left: var(--rule) solid var(--ink);
	}
	.pictures a {
		position: relative;
		display: block;
		height: 100%;
		text-decoration: none;
	}
	.frame {
		aspect-ratio: 4 / 5;
		overflow: hidden;
	}
	.frame :global(:is(img, .geometrize)) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: left top;
	}
	.pictures span {
		display: block;
		padding: 0.5rem 0.6vw 0.6rem;
		border-top: var(--rule) solid var(--ink);
		font-weight: 700;
		font-size: max(0.8125rem, 1.05vw);
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	/* Drawn over the picture, dark within light, so it shows on any of them. */
	.pictures a:focus-visible {
		outline: 0;
	}
	.pictures a:focus-visible::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 4px solid var(--ink);
		outline: 3px solid var(--paper);
		outline-offset: -7px;
	}
	.pictures a:hover span {
		background: var(--ink);
		color: var(--paper);
	}

	/* The programme again, at the end: what was played, and the rest of the work. */
	.end {
		background: var(--orange);
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
	.score {
		padding: 1.6vw var(--gutter);
		font-weight: 700;
		font-size: max(1.125rem, 1.45vw);
		line-height: 1.6;
	}
	.score a {
		margin-inline-start: 0.6em;
		white-space: nowrap;
	}
	/* All eight played: the sheet turns over and asks back, right above the address. */
	.all {
		display: flex;
		flex-direction: column;
	}
	.all .score {
		order: 1;
		padding-block: 2.4vw 2.6vw;
		background: var(--ink);
		color: var(--orange);
		font-weight: 800;
		font-size: max(2.25rem, 6.4vw);
		line-height: 1;
		letter-spacing: -0.045em;
		text-wrap: balance;
	}
	.end ul {
		display: grid;
		grid-template-columns: auto auto minmax(0, 1fr);
		border-top: var(--rule) solid var(--orange-rule);
	}
	.end li a {
		display: flex;
		align-items: flex-end;
		height: 100%;
		padding: 1.6vw 2.4vw 0 var(--gutter);
		font-weight: 800;
		font-size: 5vw;
		line-height: 0.95;
		letter-spacing: -0.045em;
		white-space: nowrap;
		text-decoration: none;
	}
	.end li + li {
		border-left: var(--rule) solid var(--orange-rule);
	}
	.end .small a {
		padding-bottom: 0.9vw;
		font-weight: 700;
		font-size: max(1rem, 1.25vw);
		letter-spacing: 0;
	}
	.end li a:hover,
	.end li a:focus-visible {
		background: var(--orange-lit);
		color: var(--paper);
	}
	.end li a:focus-visible {
		outline-color: var(--paper);
		outline-offset: -6px;
	}
	.score a:hover {
		background: none;
		color: inherit;
		text-decoration-thickness: 4px;
	}

	/* Below 900 the sheet stops scaling and becomes a stack. */
	@media (max-width: 900px) {
		.poster {
			--u: 1vw;
			grid-template-columns: minmax(0, 1fr);
		}
		.programme {
			border-right: 0;
			border-block: var(--rule-heavy) solid var(--ink);
		}
		.programme li {
			flex-basis: 11vw;
		}
		.programme .lead {
			flex-basis: 27vw;
		}
		.row {
			grid-template-columns: 46vw minmax(0, 1fr);
			padding: 0 12rem 0 1rem;
		}
		.name {
			font-size: 5.4vw;
		}
		.ver {
			padding-bottom: 0.45rem;
		}
		.out {
			right: 1rem;
			bottom: 0.45rem;
		}
		.lead .row {
			padding: 0.75rem 1rem 0;
		}
		.lead .ver {
			max-width: 60%;
		}
		.lead .name {
			font-size: 18vw;
		}
		.lead .out {
			top: 0.75rem;
		}
		.lead + .lead .row {
			padding-top: 5.4vw;
		}
		.lead + .lead .out {
			top: 5.4vw;
		}
		/* Who I am, then the products, then the sky to play with: the intro's parts
		   take their places in the stack around the programme. */
		.intro {
			display: contents;
		}
		.who,
		.intro .links {
			background: var(--lilac);
		}
		.who {
			order: -2;
			padding: 1.25rem 1rem 0;
		}
		.intro .links {
			order: -1;
			margin: 0;
			padding: 0.65rem 1rem 0.875rem;
			font-size: clamp(0.8125rem, 3.8vw, 0.9375rem);
		}
		.intro-lang {
			display: flex;
		}
		.intro-lang :global(select) {
			min-height: 2.75rem;
			font-weight: 700;
		}
		.intro h1 {
			font-size: clamp(1.95rem, 8.5vw, 2.5rem);
			grid-column: 1;
			align-self: end;
		}
		.me {
			grid-row: 1 / span 2;
			width: clamp(4rem, 18vw, 5.5rem);
			margin-top: 0;
		}
		.role {
			margin-top: 0.5rem;
		}
		.pitch {
			max-width: 52ch;
			grid-column: 1 / -1;
			margin-top: 0.75rem;
		}
		.links {
			gap: 0.4rem clamp(0.5rem, 3vw, 1.5rem);
			align-items: center;
		}
		.links .phone {
			display: inline;
		}
		/* The row keeps going past the edge of a phone, and a thumb takes it on. */
		.pictures {
			display: flex;
			overflow-x: auto;
			scroll-snap-type: x proximity;
			scroll-padding-inline: var(--gutter);
		}
		.pictures li {
			flex: 0 0 42vw;
			scroll-snap-align: start;
		}
		.pictures span {
			padding-inline: 0.75rem;
		}
		.score {
			padding-block: 1.25rem;
		}
		.score a {
			display: inline-block;
			margin-inline: 0 0.9rem;
			padding-block: 0.35rem;
		}
		.end ul {
			grid-template-columns: minmax(0, 1fr);
		}
		.end li + li {
			border-top: var(--rule) solid var(--orange-rule);
			border-left: 0;
		}
		.end li a {
			padding-top: 0.75rem;
			font-size: 13.4vw;
		}
		.end .small a {
			min-height: 2.75rem;
			padding-block: 0.6rem;
		}
	}

	/* Phones: a name and its kind share no line. The kind steps up to the row's top,
	   the address to its far end, and the name takes the full width under them. */
	@media (max-width: 600px) {
		.programme li {
			flex-basis: max(4.25rem, 18vw);
		}
		.programme .lead {
			flex-basis: max(7rem, 31vw);
		}
		.programme .lead + .lead {
			flex-basis: max(7.5rem, 34vw);
		}
		.row {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			padding: 0.5rem 1rem 0;
		}
		.ver {
			grid-row: 1;
			align-self: start;
			max-width: 55%;
			padding: 0;
		}
		.name {
			grid-row: 2;
			font-size: 8.4vw;
			white-space: nowrap;
		}
		.out {
			top: 0.5rem;
			bottom: auto;
		}
		.programme :is(.ver, .out) {
			font-size: 0.8125rem;
			line-height: 1.2;
		}
	}

	@media (pointer: coarse) {
		.intro .links {
			align-items: center;
		}
		.intro .links a {
			display: inline-flex;
			align-items: center;
			min-height: 2.75rem;
		}
		/* The address is one line among the row's text, so its target grows without
		   its type: downward over the name would steal the row's own tap. */
		.programme .out {
			padding-block: 0.5rem;
			margin-block: -0.5rem;
		}
	}
</style>
