<script lang="ts">
	// The hands of a clock, on a face that was painted without them.
	let { minutes, hands = '#15110d' }: { minutes: number; hands?: string } = $props();
</script>

<svg viewBox="-50 -50 100 100" aria-hidden="true" fill={hands}>
	<path transform="rotate({minutes / 2})" d="M-2.2 7 -1.6 -15C-5 -18 -3 -24 0 -29 3 -24 5 -18 1.6 -15L2.2 7Z" />
	<path transform="rotate({minutes * 6})" d="M-1.7 9 -.9 -41 .9 -41 1.7 9Z" />
	<circle r="3.6" />
	<circle r="1.3" fill="#c69a4f" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		filter: drop-shadow(0 0.08em 0.05em #0007);
	}
</style>
