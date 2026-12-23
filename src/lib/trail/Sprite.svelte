<script lang="ts">
	import { grid, type Pose } from './frames';

	/** `flat` draws his shadow: every pixel in the colour of the text around it. */
	let { pose, flat = false }: { pose: Pose; flat?: boolean } = $props();
</script>

<svg viewBox={grid} shape-rendering="crispEdges" aria-hidden="true">
	{#each pose as [fill, d] (fill)}
		<path fill={flat ? 'currentColor' : fill} {d} />
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
	}
</style>
