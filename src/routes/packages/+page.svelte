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
	import UsedIn from '#lib/UsedIn.svelte';
	import { npmVersions } from '#lib/versions.svelte';

	let { data } = $props();

	const locale = i18n.locale;
	const intl = intlLocale(locale);
	// svelte-ignore state_referenced_locally (prerendered: data never changes)
	const { pkgs, skills, usedLine, npmOf, linksOf } = catalog(data.uses);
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
	<section class="packages" id="packages" aria-labelledby="packages-h">
		<div class="strip"><h1 id="packages-h">{t('packages.heading')} <span>· {pkgs.length}</span></h1></div>
		<p class="lede">{t('packages.lede')} {t('packages.hub')} <a href={hub}>svelte.zaur.app</a></p>

		<BookingMachine locale={intl} language={locale} site="{origin}{to('/packages')}" {version} {npmOf} {linksOf} usedIn={usedLine} />

		<Darkroom locale={intl} {version} {npmOf} {linksOf} usedIn={usedLine} />

		<div class="here">
			<h2>{t('packages.here')}</h2>
			<ul>
				{#each running as p (p.id)}
					{@const used = usedLine(p.id)}
					<li id="pkg-{p.id}">
						<header>
							<h3><a href={p.npm}>{p.id}</a></h3>
							<PkgLinks docs={p.docs} source={p.source} />
							<span>{version(p.id)}</span>
						</header>
						<p>{p.desc}</p>
						<p>
							{#if p.id === 'svelte-search'}
								<button type="button" class="p-keys" onclick={() => (palette.open = true)}>{t('nav.search')}</button>
							{:else if p.id === 'svelte-i18n'}
								<!-- i18n.t, not t: the switch stays readable while the page shows keys. -->
								<button type="button" class="p-keys" aria-pressed={keys.on} onclick={flipKeys}>{i18n.t(keys.on ? 'packages.i18n.text' : 'packages.i18n.keys')}</button>
							{:else}
								<a class="p-keys" href="#sky">{skyTitle('krakow')}</a>
							{/if}
						</p>
						<div class="p-foot">
							<Install cmd="npm i {p.name}" />
							{#if used}<p class="p-used"><UsedIn list={used} /></p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<div id="radiobartek"><Sky href="https://radiobartek.com" /></div>

	<section class="skills" id="skills" aria-labelledby="skills-h">
		<h2 id="skills-h">{t('skills.heading')}</h2>
		<ul class="table">
			{#each skills as s (s.name)}
				<li>
					<a class="t-name" href={s.source}>{s.name}</a>
					<div>
						<p>{s.desc}</p>
						<Install cmd="npx skills add nomideusz/{s.name}" />
					</div>
					<a class="t-src" href={s.source}>{t('skills.source')}</a>
				</li>
			{/each}
		</ul>
	</section>
</main>

<style>
	/* The three whose demo is this page: head, one line, a way to try it, the install. */
	.here h2 {
		padding: 1.4vw 1.39vw 0.8vw;
		border-bottom: var(--rule) solid var(--ink);
		font-weight: 800;
		font-size: max(2rem, 3.6vw);
		line-height: 1.05;
		letter-spacing: -0.035em;
	}
	.here ul {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.here li {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		min-width: 0;
		padding-bottom: 1rem;
	}
	.here li + li {
		border-left: var(--rule) solid var(--ink);
	}
	.here li:target header {
		background: var(--chip);
	}
	.here header {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		padding: 0.5rem 1.39vw 0.45rem;
		border-bottom: var(--rule) solid var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.here h3 {
		margin: 0;
		font-weight: 700;
		font-size: max(1.125rem, 1.45vw);
		letter-spacing: -0.02em;
	}
	.here h3 a {
		text-decoration: none;
	}
	.here h3 a:hover {
		text-decoration: underline;
	}
	.here li > p,
	.p-foot {
		padding-inline: 1.39vw;
	}
	.p-foot {
		display: grid;
		gap: 0.4rem;
		justify-items: start;
		margin-top: auto;
	}
	.p-used {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	.p-keys {
		display: inline-block;
		padding: 0.1rem 0.5rem;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		background: var(--ink);
		color: var(--paper);
		font: inherit;
		font-size: 0.875rem;
		text-decoration: none;
		cursor: pointer;
	}
	.p-keys:hover {
		background: var(--orange);
		color: var(--ink);
	}
	.p-keys[aria-pressed='true'] {
		background: none;
		color: var(--ink);
	}
	.p-keys[aria-pressed='true']:hover {
		background: var(--chip);
	}

	.skills {
		padding: 1.4vw var(--gutter) 2.5rem;
		border-top: var(--rule) solid var(--ink);
		border-bottom: var(--rule-heavy) solid var(--ink);
	}
	.skills h2 {
		margin-bottom: 0.8vw;
		font-weight: 800;
		font-size: max(2rem, 3.6vw);
		line-height: 1.05;
		letter-spacing: -0.035em;
	}
	.skills li {
		display: grid;
		grid-template-columns: minmax(12rem, 18rem) minmax(0, 62ch) auto;
		gap: 0.5rem 2rem;
		align-items: baseline;
		padding: 0.75rem 0;
		border-top: var(--rule) solid var(--ink);
	}
	.skills div {
		display: grid;
		gap: 0.6rem;
		justify-items: start;
	}
	.t-name {
		font-weight: 800;
		font-size: 1.125rem;
		text-decoration: none;
	}
	.t-name:hover {
		text-decoration: underline;
	}
	.t-src {
		display: inline-flex;
		align-items: center;
		justify-self: end;
		min-height: 1.5rem;
	}
	@media (max-width: 900px) {
		.here h2 {
			padding: 1.25rem 1rem 0.6rem;
		}
		.here ul {
			grid-template-columns: minmax(0, 1fr);
		}
		.here li + li {
			border-top: var(--rule) solid var(--ink);
			border-left: 0;
		}
		.here header {
			align-items: center;
			padding-inline: 1rem;
		}
		.here li > p,
		.p-foot {
			padding-inline: 1rem;
		}
		.skills {
			padding-top: 1.25rem;
		}
		.skills li {
			grid-template-columns: minmax(0, 1fr);
		}
		.t-src {
			justify-self: start;
		}
	}
	@media (pointer: coarse) {
		.p-keys,
		.t-src {
			min-height: 2.75rem;
		}
	}
</style>
