<script lang="ts">
	let { moving }: { moving: boolean } = $props();
</script>

<i class={{ moving }}></i>

<style>
	i {
		position: absolute;
		inset: 0;
		border-radius: 50% 50% 46% 46% / 72% 72% 28% 28%;
		background: radial-gradient(ellipse at 50% 74%, #fffbe0 12%, #ffd268 45%, #ff8a2c 78%, transparent);
		box-shadow: 0 0 2.4rem 0.7rem #ffb95480;
		transform-origin: 50% 100%;
	}
	.moving {
		animation: burn 1.3s ease-in-out infinite alternate;
	}
	@keyframes burn {
		30% { transform: scale(0.94, 1.06) skewX(2deg); }
		65% { transform: scale(1.04, 0.95) skewX(-3deg); }
		100% { transform: scale(0.97, 1.03); }
	}
</style>
