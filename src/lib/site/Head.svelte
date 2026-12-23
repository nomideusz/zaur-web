<script lang="ts">
	// A page's place in the world: title, canonical, its other languages, the share card.
	import { alternates, intlLocale } from '@nomideusz/svelte-i18n';
	import { origin, to } from '#lib/catalog';
	import { i18n, t } from '#lib/i18n';
	import { routing } from '#lib/i18n-routing';

	let { path, title, description, ld }: { path: string; title: string; description: string; ld?: unknown } = $props();

	const locale = i18n.locale;
	const url = $derived(`${origin}${to(path)}`);
	const links = $derived(alternates(path, routing, origin));
	// intlLocale leaves bare codes it has no region for (de, fr) as they are; og:locale needs one.
	const region: Record<string, string> = { de: 'de-DE', fr: 'fr-FR' };
	const og = (l: string) => intlLocale(region[l] ?? l).replace('-', '_');
	// Only the prerendered profile is inserted. Escape every opening angle bracket
	// in its JSON so no value can terminate the script element.
	const structuredData = $derived(ld ? `<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}<\/script>` : '');
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	{#each links as l (l.hreflang)}<link rel="alternate" hreflang={l.hreflang} href={l.href} />{/each}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Zaur" />
	<meta property="og:locale" content={og(locale)} />
	{#each routing.supportedLocales.filter((l) => l !== locale) as l (l)}<meta property="og:locale:alternate" content={og(l)} />{/each}
	<meta property="og:url" content={url} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="{origin}/og.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={t('meta.ogAlt')} />
	<meta name="twitter:card" content="summary_large_image" />
	{#if ld}{@html structuredData}{/if}
</svelte:head>
