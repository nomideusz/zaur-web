<script lang="ts">
	import '#lib/site.css';
	import display from '#lib/fonts/roboto-serif-latin-900-italic.woff2?url';
	import displayCyrillic from '#lib/fonts/roboto-serif-cyrillic-900-italic.woff2?url';
	import bold from '#lib/fonts/inter-tight-latin-700.woff2?url';
	import text from '#lib/fonts/inter-tight-latin-500.woff2?url';
	import cyrillic from '#lib/fonts/inter-tight-cyrillic-var.woff2?url';
	import { i18n } from '#lib/i18n';
	import { keys } from '#lib/keys.svelte';
	import Shell from '#lib/site/Shell.svelte';
	import { onNavigate } from '$app/navigation';
	import { prefersReducedMotion } from 'svelte/motion';

	let { data, children } = $props();
	// The loader is synchronous, so this switches before the page renders: the
	// prerendered HTML and the hydrated page are in the same language. A switch
	// reloads the page, so the locale never changes under a mounted page.
	// svelte-ignore state_referenced_locally
	i18n.setLocale(data.locale);
	// Off the trail and back onto it: one view dissolves into the other.
	onNavigate((navigation) => {
		if (!document.startViewTransition || prefersReducedMotion.current || navigation.from?.route.id === navigation.to?.route.id) return;
		return new Promise((go) => {
			document.startViewTransition(async () => {
				go();
				await navigation.complete;
			});
		});
	});
	// The page for a wrong address is one file for every language: name the right one.
	$effect(() => {
		document.documentElement.lang = data.locale;
	});
	// A key has no spaces to wrap at: let it break anywhere rather than run into the next column.
	$effect(() => {
		document.documentElement.classList.toggle('keys-on', keys.on);
	});
</script>

<svelte:head>
	{#if data.locale === 'uk'}
		<link rel="preload" href={cyrillic} as="font" type="font/woff2" crossorigin="anonymous" />
		<link rel="preload" href={displayCyrillic} as="font" type="font/woff2" crossorigin="anonymous" />
	{:else}
		<link rel="preload" href={display} as="font" type="font/woff2" crossorigin="anonymous" />
	{/if}
	<link rel="preload" href={bold} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={text} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{#key keys.on}<Shell>{@render children()}</Shell>{/key}
