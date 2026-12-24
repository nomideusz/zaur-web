<script lang="ts">
	import post from '../rooms/post.webp';
	let { ink }: { ink: string } = $props();
</script>

<div class="paper" style:background-image="url({post})" aria-hidden="true">
	<svg viewBox="0 0 900 600" fill="none" stroke="#193e4a" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">
		<path d={ink} />
	</svg>
</div>

<style>
	.paper { width: 100%; aspect-ratio: 1.5; background-size: 100% 100%; border-radius: .6%; pointer-events: none; }
	svg { display: block; width: 100%; mix-blend-mode: multiply; }
</style>
