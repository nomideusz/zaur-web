<script lang="ts">
	// Every package once, where it runs: two on one picture (Darkroom), five along one
	// booking (BookingMachine), three that this site itself stands on.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { onMount, tick } from 'svelte';
	import BookingMachine from '#lib/BookingMachine.svelte';
	import { catalog, hub, origin, to } from '#lib/catalog';
	import Darkroom from '#lib/Darkroom.svelte';
	import { i18n, t } from '#lib/i18n';
	import Install from '#lib/Install.svelte';
	import { keys } from '#lib/keys.svelte';
	import { watchOpened } from '#lib/opened.svelte';
	import { palette } from '#lib/Palette.svelte';
	import PkgLinks from '#lib/PkgLinks.svelte';
	import Sky from '#lib/Sky.svelte';
	import { skyTitle } from '#lib/places';
	import Head from '#lib/site/Head.svelte';
	import { scenes } from '#lib/trail/scenes';
	import Vista from '#lib/trail/Vista.svelte';
	import UsedIn from '#lib/UsedIn.svelte';
	import { npmVersions } from '#lib/versions.svelte';

	let { data } = $props();

	const locale = i18n.locale;
	const intl = intlLocale(locale);
	const { pkgs, skills, usedLine, npmOf, linksOf } = catalog();
	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const version = npmVersions(data.versions, pkgs.map((p) => p.id));
	// The three whose demo is this site itself: its sky, its search, its languages.
	const running = ['zaur-world', 'svelte-search', 'svelte-i18n'].map((id) => pkgs.find((p) => p.id === id)!);

	// The package demonstrating itself: the whole page as its message keys, and
	// back, from the bar or its row. zaur.app/packages#keys opens it that way (the demo
	// site links there). What is being read stays put while everything around it
	// changes length; the #keys link, arriving from elsewhere, centres the row.
	// The page above keeps settling for a few frames after the swap (Firefox and
	// Safari don't anchor scrolling through it), so it is held for a second, on
	// every resize only: scrolling meanwhile is left alone.
	const flipKeys = async () => {
		const arriving = location.hash === '#keys';
		const reading = arriving ? null : document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('[id]');
		const id = reading?.id;
		const at = () => (id ? document.getElementById(id)?.getBoundingClientRect().top : undefined);
		const before = at();
		keys.on = !keys.on;
		if (arriving) history.replaceState(null, '', location.pathname);
		await tick();
		if (arriving) return document.getElementById('pkg-svelte-i18n')?.scrollIntoView({ block: 'center' });
		if (before === undefined) return;
		const hold = () => {
			const after = at();
			if (after !== undefined) scrollBy({ top: after - before, behavior: 'instant' });
		};
		hold();
		const settling = new ResizeObserver(hold);
		settling.observe(document.body);
		setTimeout(() => settling.disconnect(), 1000);
	};

	onMount(watchOpened);
	onMount(() => {
		if (location.hash === '#keys' && !keys.on) flipKeys();
	});
</script>

<Head path="/packages" title="{t('packages.heading')} · Bartosz Dymet" description={t('packages.lede')} />

<main id="main">
	<section id="packages" aria-labelledby="packages-h">
		<Vista scene={scenes.packages}>
			<h1 id="packages-h">{t('packages.heading')}</h1>
			<p>{t('packages.lede')} {t('packages.hub')} <a href={hub}>svelte.zaur.app</a></p>
		</Vista>

		<BookingMachine locale={intl} language={locale} site="{origin}{to('/packages')}" {version} {npmOf} {linksOf} usedIn={usedLine} />

		<Darkroom locale={intl} {version} {npmOf} {linksOf} usedIn={usedLine} />

		<div class="part here">
			<h2>{t('packages.here')}</h2>
			<ul>
				{#each running as p (p.id)}
					{const used = $derived(usedLine(p.id))}
					<li id="pkg-{p.id}">
						<header>
							<h3><a href={p.npm}>{p.id}</a></h3>
							<PkgLinks docs={p.docs} source={p.source} />
							<span>{version(p.id)}</span>
						</header>
						<p>{p.desc}</p>
						<p>
							{#if p.id === 'svelte-search'}
								<button type="button" class="act" onclick={() => (palette.open = palette.workings = true)}>{t('nav.search')}</button>
							{:else if p.id === 'svelte-i18n'}
								<!-- i18n.t, not t: the switch stays readable while the page shows keys. -->
								<button type="button" class="act" aria-pressed={keys.on} onclick={flipKeys}>{i18n.t(keys.on ? 'packages.i18n.text' : 'packages.i18n.keys')}</button>
							{:else}
								<a class="act" href="#sky">{skyTitle('krakow')}</a>
							{/if}
						</p>
						<div class="install">
							<Install cmd="npm i {p.name}" />
							{#if used}<p class="used"><UsedIn list={used} /></p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<div class="part sky" id="radiobartek"><Sky href="https://radiobartek.com" /></div>

	<section class="part skills" id="skills" aria-labelledby="skills-h">
		<h2 id="skills-h">{t('skills.heading')}</h2>
		<ul>
			{#each skills as s (s.name)}
				<li>
					<a class="name" href={s.source}>{s.name}</a>
					<div>
						<p>{s.desc}</p>
						<Install cmd="npx skills add nomideusz/{s.name}" />
					</div>
					<a class="source" href={s.source}>{t('skills.source')}</a>
				</li>
			{/each}
		</ul>
	</section>
</main>

<style>
	/* The three whose demo is this page: name, one line, a way to try it, the install. */
	.here ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 2.5rem clamp(2rem, 4vw, 4.5rem);
		margin-top: 2rem;
	}
	.here li {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		align-items: start;
		min-width: 0;
		padding-top: 1rem;
		border-top: 1px solid var(--edge-line);
		scroll-margin-top: calc(var(--bar) + 1rem);
	}
	.here li:target {
		border-top-color: var(--ember);
	}
	.here header {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		width: 100%;
		font-variant-numeric: tabular-nums;
	}
	.here header > span,
	.used {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	h3 {
		font-size: 1.375rem;
	}
	h3 a,
	.name {
		text-decoration: none;
	}
	h3 a:hover,
	.name:hover {
		text-decoration: underline;
	}
	.install {
		display: grid;
		gap: 0.6rem;
		justify-items: start;
		margin-top: auto;
	}
	.sky {
		display: flex;
		flex-direction: column;
	}
	.skills ul {
		margin-top: 2rem;
	}
	.skills li {
		display: grid;
		grid-template-columns: minmax(12rem, 18rem) minmax(0, 62ch) auto;
		gap: 0.5rem 2rem;
		align-items: baseline;
		padding: 1.25rem 0;
		border-top: 1px solid var(--line);
	}
	.skills div {
		display: grid;
		gap: 0.75rem;
		justify-items: start;
	}
	.name {
		font-weight: 700;
		font-size: 1.1875rem;
		letter-spacing: -0.015em;
	}
	.source {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}
	@media (max-width: 900px) {
		.here ul,
		.skills li {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (pointer: coarse) {
		.source {
			min-height: 2.75rem;
		}
	}
</style>
