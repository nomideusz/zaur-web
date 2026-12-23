<script lang="ts">
	// The way into a place on the trail: a sheet with everything on one product. It has an
	// address, #how-<id>, and a place in the history: Back closes it, as it leaves a page.
	// Shell follows the address, and opens or shuts the sheet when that changes.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import type { Scene } from '#lib/trail/scenes';
	import Icon from './Icon.svelte';
	import Study from './Study.svelte';

	let { w, scene, live, total }: { w: Work; scene: Scene; live: string[]; total: number } = $props();
	let sheet: HTMLDialogElement;
	let opener: HTMLButtonElement;
	const address = $derived(`#how-${w.id}`);

	async function open(event: MouseEvent) {
		// Without script the button's own command opens it.
		event.preventDefault();
		sheet.showModal();
		await goto(address, { shallow: true, state: { sheet: w.id } });
		if (!sheet.open) leave();
	}
	/** Shut by hand, it gives its address back; shut by Back, it already has. */
	function leave() {
		if (location.hash !== address) return;
		if (page.state.sheet === w.id) return history.back();
		// Opened by its address: there is only the stop to go back to.
		goto(`#${w.id}`, { replace: true, reset: false });
		opener.focus({ preventScroll: true });
	}
</script>

<button
	class="read"
	type="button"
	aria-haspopup="dialog"
	command="show-modal"
	commandfor="how-{w.id}"
	bind:this={opener}
	onclick={open}
>
	{t('trail.how')}<span class="sr"> {w.name}</span>
</button>
<dialog id="how-{w.id}" bind:this={sheet} aria-labelledby="built-{w.id}" closedby="any" onclose={leave} onclick={(e) => e.target === sheet && sheet.close()}>
	<div class="shut">
		<button
			class="act"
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
	<div class="place" style:--sky={scene.sky} style:background-image="url({scene.art})"></div>
	<Study {w} {live} {total} />
</dialog>

<style>
	.read {
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		cursor: pointer;
	}
	.read:hover {
		text-decoration-thickness: 2px;
	}
	dialog {
		/* What stands in the sheet keeps this far from its sides. */
		--inset: clamp(1.25rem, 5cqw, 3.5rem);
		width: min(64rem, 100vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0 0 0 auto;
		padding: 0;
		border: 0;
		background: var(--cream);
		color: var(--forest);
		font-size: 1rem;
		font-weight: 500;
		overscroll-behavior: contain;
	}
	@media (min-width: 66rem) {
		dialog {
			border-radius: var(--round) 0 0 var(--round);
		}
	}
	dialog::backdrop {
		background: var(--scrim);
	}
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
	/* It takes no room of its own: the button floats over the place, then beside the text. */
	.shut {
		position: sticky;
		top: 0;
		z-index: 2;
		display: flex;
		justify-content: flex-end;
		height: 0;
	}
	.shut button {
		margin: 1rem 1rem 0 0;
		border-color: var(--edge-line);
		background: var(--cream);
		color: var(--forest);
	}
	.shut button:hover {
		border-color: var(--forest);
		background: var(--mist);
	}
	/* On a phone the words fill the sheet from side to side, so there it has a bar to itself. */
	@media (max-width: 760px) {
		.shut {
			height: auto;
			padding: 0.5rem 1rem;
			border-bottom: 1px solid var(--line);
			background: var(--cream);
		}
		.shut button {
			margin: 0;
		}
	}
	/* The place he stopped at, seen from closer. */
	.place {
		height: clamp(9rem, 30svh, 19rem);
		background-color: var(--sky);
		background-position: 88% 62%;
		background-size: max(118%, 40rem) auto;
	}
	/* Lettered like the place it opens from. */
	dialog :global(.body > h3) {
		font: italic 900 clamp(2rem, 7cqw, 3.6rem) / 1 var(--display);
		letter-spacing: -0.022em;
		color: var(--rust);
	}
	@media (prefers-reduced-motion: no-preference) {
		dialog[open] {
			animation: slide 280ms cubic-bezier(0.15, 0.7, 0.25, 1);
		}
		@keyframes slide {
			from {
				translate: 100%;
			}
		}
	}
</style>
