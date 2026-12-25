<script lang="ts">
	// The house has had its letter, for whoever sees the walk without the film: every window
	// is lit, and nobody stands in any of them. The film has its own (film/plates.ts, night.ts).
	import { scenes } from './scenes';

	let { night }: { night: boolean } = $props();
	const day: [x: number, y: number, w: number, h: number][] = [
		[72.55, 49.4, 2.55, 5.6], [79.2, 49.4, 2.45, 5.6], [72.55, 60, 2.55, 5.6], [79.2, 60, 2.45, 5.6],
		[72.65, 70.7, 4.25, 6], [86.35, 39.9, 1.3, 5], [86.5, 49.3, 1.45, 5.5], [86.7, 60, 1.35, 5.7]
	];
	const late: typeof day = [[73.25, 42.1, 1.35, 3], [86.85, 70.8, 1.15, 4.4]];
	/** The window next door, laid over the one somebody stood in. */
	const panes = $derived(night ? day : [day[1]!]);
</script>

<div class="house" aria-hidden="true">
	{#each panes as [x, y, w, h], i (i)}
		{const from = $derived(x === 79.2 && y < 50 ? 72.65 : x)}
		<b style:left="{x}%" style:top="{y}%" style:width="{w}%" style:height="{h}%" style:background="url({scenes.mail.art}) {(from / (100 - w)) * 100}% {(y / (100 - h)) * 100}% / {10000 / w}% {10000 / h}%" style:animation-delay="{i * 0.4}s"></b>
	{/each}
	{#each late as [x, y, w, h], i (i)}
		<b class="late" style:left="{x}%" style:top="{y}%" style:width="{w}%" style:height="{h}%" style:animation-delay="{3.4 + i * 0.5}s"></b>
	{/each}
</div>

<style>
	.house {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	b {
		position: absolute;
	}
	.late {
		background: #f39a3c9c;
		box-shadow: 0 0 0.5em #ffb04f70;
	}
	@media (prefers-reduced-motion: no-preference) {
		b {
			animation: on 0.5s backwards;
		}
	}
	@keyframes on {
		from { opacity: 0; }
	}
</style>
