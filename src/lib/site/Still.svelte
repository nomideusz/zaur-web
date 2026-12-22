<script lang="ts">
	import { GeometrizedImage } from '@nomideusz/svelte-geometrize';
	import { shapesOf } from '#lib/shapes';
	import { held } from './held.svelte';

	let { src, top = false }: { src: string; top?: boolean } = $props();
	const placeholder = $derived(shapesOf(src));
</script>

<!-- A capture paints as its build-time triangles, then opens into the photo;
     re-keyed on the switch so the triangles play again either way. -->
{#if placeholder}
	{#key held.on}
		<GeometrizedImage {placeholder} src={held.on ? undefined : src} alt="" loading="lazy" revealMs={900} objectPosition={top ? 'left top' : 'center'} />
	{/key}
{:else}
	<img {src} alt="" width="1200" height="750" loading="lazy" decoding="async" />
{/if}
