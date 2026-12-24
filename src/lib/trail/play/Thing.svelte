<script lang="ts">
	// Something that stands in a room, over its picture and at its depth.
	import { getContext, type Snippet } from 'svelte';
	import { image } from './items';
	import type { Item } from './quest';

	let { item, src, at, turn = 0, tall = 1, near, light = 1, flat = false, class: extra, children }: {
		item?: Item;
		src?: string;
		/** Its middle and its width, in percent of the picture. */
		at: [x: number, y: number, width: number];
		turn?: number;
		/** Its height against its width. */
		tall?: number;
		near?: number;
		light?: number;
		/** It lies there, seen from above. */
		flat?: boolean;
		class?: string;
		children?: Snippet;
	} = $props();
	const depth = getContext<(x: number, y: number) => number>('near');
	const d = $derived((near ?? depth(at[0] / 100, at[1] / 100)) - 0.62);
	const art = $derived(src ?? (item && image(item)));
</script>

<div class={['thing', extra, { flat }]} style:left="{at[0]}%" style:top="{at[1]}%" style:width="{at[2]}%" style:aspect-ratio={1 / tall} style:--near={d.toFixed(3)} style:rotate="{turn}deg">
	{#if art}<img src={art} alt="" style:filter="brightness({light}) drop-shadow(.1em .35em .3em #05100fb0)" />{/if}
	{@render children?.()}
</div>

<style>
	.thing {
		position: absolute;
		translate: -50% -50%;
		transform: translate(calc(var(--lx, 0px) * var(--near)), calc(var(--ly, 0px) * var(--near)));
		pointer-events: none;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
		transition: filter 0.6s;
	}
	.flat img {
		object-fit: fill;
	}
</style>
