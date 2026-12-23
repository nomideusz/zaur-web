<script lang="ts">
	import type { Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Icon from './Icon.svelte';
	import Study from './Study.svelte';

	let { w, live, total }: { w: Work; live: string[]; total: number } = $props();
	let sheet: HTMLDialogElement;
</script>

<button
	class="read"
	type="button"
	aria-haspopup="dialog"
	command="show-modal"
	commandfor="how-{w.id}"
	onclick={() => {
		if (!('commandForElement' in HTMLButtonElement.prototype)) sheet.showModal();
	}}
>
	{t('trail.how')}<span class="sr"> {w.name}</span>
</button>
<dialog id="how-{w.id}" bind:this={sheet} aria-labelledby="built-{w.id}" closedby="any" onclick={(e) => e.target === sheet && sheet.close()}>
	<div class="shut">
		<strong>{w.name}</strong>
		<button
			type="button"
			command="close"
			commandfor="how-{w.id}"
			onclick={() => {
				if (!('commandForElement' in HTMLButtonElement.prototype)) sheet.close();
			}}
		>
			{t('trail.close')}
			<Icon name="close" />
		</button>
	</div>
	<Study {w} {live} {total} />
</dialog>

<style>
	button {
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		font-weight: 700;
		color: inherit;
		min-height: 44px;
	}
	.read {
		text-decoration: underline;
		text-underline-offset: 0.25em;
		text-decoration-thickness: 1px;
	}
	.read:hover {
		text-decoration-thickness: 2px;
	}
	dialog {
		width: min(70rem, 96vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0 0 0 auto;
		padding: 0;
		border: 0;
		background: var(--ground);
		color: var(--ink);
		font-size: 1rem;
		font-weight: 500;
		overscroll-behavior: contain;
	}
	dialog::backdrop {
		background: #061319aa;
	}
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
	.shut {
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: sticky;
		top: 0;
		z-index: 2;
		padding: 0.3rem 1rem;
		color: var(--cream);
		background: var(--forest);
	}
	.shut strong {
		font: 700 1.325rem/1.1 var(--sans);
		letter-spacing: -0.02em;
	}
	.shut button {
		display: flex;
		align-items: center;
		gap: 0.75em;
	}
	button:focus-visible {
		outline-color: currentColor;
	}
	@media (prefers-reduced-motion: no-preference) {
		dialog[open] {
			animation: slide 220ms cubic-bezier(0.15, 0.7, 0.25, 1);
		}
		@keyframes slide {
			from {
				translate: 100%;
			}
		}
	}
</style>
