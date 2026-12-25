<script lang="ts">
	// The letter held up to be read: all of it, or as much as has been found.
	import { t } from '#lib/i18n';
	import { focus } from './journal.svelte';
	import { outline, pieces as all } from './letter';
	import Sheet from './Sheet.svelte';

	let { pieces, close }: { pieces?: number[]; close: () => void } = $props();
	const whole = $derived(!pieces);
	const said = $derived(whole ? `${t('letter.1')} ${t('letter.2')} ${t('letter.3')}` : `${t('item.scrap')}.`);
</script>

<button type="button" class="read" aria-label="{said} {t('trail.close')}" onclick={close} {@attach focus}>
	<span class="page">
		{#each all as piece, i (i)}
			{#if whole || pieces!.includes(i)}<span class="torn"><span style:clip-path={outline(piece)}><Sheet /></span></span>{/if}
		{/each}
	</span>
</button>

<style>
	.read {
		position: absolute;
		inset: 0;
		z-index: 3;
		display: grid;
		place-items: center;
		width: 100%;
		border: 0;
		padding: 0;
		background: radial-gradient(circle, #0b2f33d9, #050f10f2 72%);
		cursor: pointer;
	}
	.read:focus-visible {
		outline: 2px solid var(--cream);
		outline-offset: -8px;
	}
	.page {
		position: relative;
		display: block;
		width: min(92vw, 108dvh, 860px);
		aspect-ratio: 1.5;
	}
	.torn {
		position: absolute;
		inset: 0;
		filter: drop-shadow(0 0 1px #fff6dc) drop-shadow(0 0.4rem 0.7rem #0009);
	}
	.torn > span {
		display: block;
	}
	:global(.room.moving) .page {
		animation: unfold 0.5s cubic-bezier(0.16, 1, 0.3, 1);
	}
	@keyframes unfold {
		from { opacity: 0; transform: translateY(12%) rotate(-5deg) scale(0.7); }
	}
</style>
