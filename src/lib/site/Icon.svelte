<script lang="ts">
	const paths = {
		open: 'M5 19 19 5M6 5h13v13',
		chevron: 'm5 9 7 7 7-7',
		letter: 'M4.5 4.5h15a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM3 6l9 7 9-7',
		search: 'M17.5 10.25a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 1 1 14.5 0ZM15.5 15.5 21 21',
		menu: 'M2 5h20M2 12h20M2 19h20',
		close: 'M5 5l14 14M19 5 5 19',
		pause: 'M8 5v14M16 5v14',
		play: 'M8 5l11 7-11 7V5Z',
		back: 'M20 12H4M11 5l-7 7 7 7',
		sound: 'M3 9v6h4l6 5V4L7 9H3ZM17 8.5a5 5 0 0 1 0 7M19.8 5.6a9 9 0 0 1 0 12.8',
		quiet: 'M3 9v6h4l6 5V4L7 9H3ZM17 9.5l5 5M22 9.5l-5 5'
	};
	let { name }: { name: keyof typeof paths | 'heart' } = $props();
</script>

<svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
	{#if name === 'heart'}
		<path class="heart" d="M12 21.6C8.7 19.2 1 13.7 1 7.9 1 1.6 8.6.1 12 5.2 15.4.1 23 1.6 23 7.9c0 5.8-7.7 11.3-11 13.7Z" />
	{:else}
		<path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d={paths[name]} />
	{/if}
</svg>

<style>
	.heart {
		fill: var(--ember);
	}
	svg {
		width: 1.1em;
		height: 1.1em;
		flex: none;
	}
</style>
