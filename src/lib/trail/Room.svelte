<script lang="ts">
	import type { Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Icon from '#lib/site/Icon.svelte';
	import { deep, negative, warm } from './rooms';
	import type { Journal } from './play/journal.svelte';
	import Guide from './play/Guide.svelte';
	import Letter from './play/Letter.svelte';
	import { route, ways, type Item } from './play/quest';
	import { recallSound, sound, turnSound } from './play/sound.svelte';

	let { id, from, work, journal, moving }: {
		id: string;
		/** The room somebody comes out of, if it is not the path. */
		from?: string;
		work?: Work;
		journal: Journal;
		moving: boolean;
	} = $props();
	// svelte-ignore state_referenced_locally (a room is made anew for every visit)
	const back = !!from && route(from).includes(id);
	/** Whoever only looks round sees nothing of the game: it begins with the first thing found. */
	const playing = $derived(deep.has(id) || journal.done.length > 0);
	// svelte-ignore state_referenced_locally
	journal.held = undefined;
	const held = $derived(journal.held);
	/** The old rooms were painted by day. */
	const shade = $derived(['fixtar', 'szkolyjogi', 'contact', 'kruk'].includes(id) || deep.has(id) ? 0 : journal.lit(id) ? 0.16 : 0.62);

	const scene = import('./play/Scene.svelte');
	const found = $derived(journal.found.includes(id));
	let loaded = $state(false);
	let failed = $state(false);
	let ray: HTMLDivElement;

	function open(dialog: HTMLDialogElement) {
		dialog.showModal();
		round();
		recallSound();
		return () => dialog.close();
	}
	/** Where the picture is wider than the screen, looking round starts in the middle of it. */
	function round() {
		view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
	}
	function look(event: PointerEvent) {
		if (event.pointerType === 'touch' || event.buttons || view.scrollWidth <= view.clientWidth) return;
		view.scrollLeft = (event.clientX / view.clientWidth) * (view.scrollWidth - view.clientWidth);
	}
	let view: HTMLDivElement;
	// The rooms that can be reached from here are fetched while somebody looks round.
	$effect(() => {
		if (!loaded || !playing) return;
		const on = ways.filter((way) => way.from === id && journal.open(way.to)).map(({ to }) => to);
		const soon = setTimeout(() => on.forEach((room) => void warm(room)), 400);
		return () => clearTimeout(soon);
	});

	function light(event: PointerEvent) {
		look(event);
		if (!moving || event.pointerType === 'touch') return;
		ray.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
	}
</script>

<dialog
	class={['room', id, { moving, loaded, back, inner: from }]}
	aria-label={t('door.' + (id === 'stairs' && !from ? 'front' : id))}
	{@attach open}
	oncancel={(e) => {
		e.preventDefault();
		if (held) journal.held = undefined;
		else history.back();
	}}
	onpointermove={light}
>
	<div class="aperture" aria-busy={!loaded && !failed} bind:this={view}>
		<div class="negative" style:--negative="url({negative(id)})">
			<img class="still" src={negative(id)} fetchpriority="high" alt="" onload={() => loaded = true} onerror={() => failed = true} />
			{#if loaded}
				{#if moving}
					<div class="exposure" aria-hidden="true">
						{#each Array(20) as _, i (i)}
							<i style:left="{(i * 37) % 70 + 15}%" style:top="{(i * 17) % 80 + 10}%" style:animation-delay="{-i * 1.37}s"></i>
						{/each}
					</div>
				{/if}
				{#if journal.night && shade}<div class="late" style:opacity={shade}></div>{/if}
				{#await scene then { default: Scene }}
					<Scene {id} {moving} {journal} discover={() => journal.remember(id)} />
				{:catch}
					<button class="retry" type="button" onclick={() => history.back()}>{t('trail.close')}</button>
				{/await}
			{/if}
		</div>
	</div>
	<div class="vignette"></div>
	<div class="ray" bind:this={ray}></div>

	{#if work && (found || failed)}
		<a class="signature" href={work.demos?.[0].href ?? work.href}>
			{work.name}{#if work.demos || work.demo}{' '}<span>{t('trail.tag')}</span>{/if}
			<Icon name="open" />
		</a>
	{/if}
	<button class="exit" type="button" aria-label={t('trail.close')} onclick={() => history.back()}>
		<Icon name="close" />
	</button>
	{#if playing}
		<button class="exit sound" type="button" aria-label={t('hint.sound')} aria-pressed={sound.on} onclick={turnSound}>
			<Icon name={sound.on ? 'sound' : 'quiet'} />
		</button>
		{#if id !== 'bench' || !journal.did('sit')}<Guide {id} {journal} {moving} look={(item: Item) => (journal.held = item)} />{/if}
		<p class="heard" aria-live="polite">{journal.heard}</p>
		{#if held}
			{#if held === 'scrap' || held === 'letter'}
				<Letter pieces={held === 'letter' ? undefined : journal.scraps} close={() => (journal.held = undefined)} />
			{:else}
				{#await import('./play/Hand.svelte') then { default: Hand }}
					<Hand item={held} {moving} close={() => (journal.held = undefined)} />
				{/await}
			{/if}
		{/if}
	{/if}
</dialog>

<style>
	dialog {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100dvh;
		max-width: none;
		max-height: none;
		overflow: clip;
		overscroll-behavior: contain;
		border: 0;
		margin: 0;
		padding: 0;
		background: #090f0e;
		color: var(--cream);
		-webkit-user-select: none;
		user-select: none;
		touch-action: manipulation;
		--cut: cubic-bezier(.16, 1, .3, 1);
		--h: max(56.28vw, min(100dvh, 156vw));
		--w: calc(1.7769 * var(--h));
		--gold: radial-gradient(closest-side, #fffad4 0%, #ffc55a85 25%, #f6851d33 52%, transparent);
	}
	dialog::backdrop {
		background: transparent;
	}
	.moving:not(.inner) {
		animation: shutter 540ms ease-in-out both;
	}
	.exit.sound {
		right: calc(max(1.25rem, env(safe-area-inset-right)) + 54px);
	}
	.heard {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
	}
	@keyframes shutter {
		0%, 27% { opacity: 0; }
		100% { opacity: 1; }
	}
	button, .negative :global(button) {
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		color: inherit;
	}
	.exit {
		position: absolute;
		top: max(1.25rem, env(safe-area-inset-top));
		right: max(1.25rem, env(safe-area-inset-right));
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		font-size: 1.25rem;
		background: rgb(9 30 30 / .76);
		transition: color 150ms, background-color 150ms;
	}
	.exit:hover {
		color: var(--forest);
		background: var(--cream);
	}
	button:focus-visible, .negative :global(button:focus-visible), a:focus-visible {
		outline: 2px solid var(--cream);
		outline-offset: 3px;
		box-shadow: 0 0 0 7px var(--forest);
	}
	.aperture, .exposure, .still, .late {
		position: absolute;
		inset: 0;
	}
	.aperture {
		overflow: clip;
	}
	.aperture[aria-busy="true"]::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -50%;
		width: 5rem;
		aspect-ratio: 1;
		background: var(--gold);
	}
	.moving .aperture[aria-busy="true"]::before {
		animation: glow 900ms ease-in-out infinite alternate;
	}
	.late {
		background: #2b4d74;
		mix-blend-mode: multiply;
		pointer-events: none;
		transition: opacity 1.4s;
	}
	.vignette {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(ellipse at center, transparent 40%, rgb(1 6 8 / .47));
	}
	.negative {
		position: absolute;
		top: 50%;
		left: 50%;
		width: var(--w);
		height: var(--h);
		translate: -50% -50%;
	}
	.still {
		display: block;
		width: 100%;
		height: 100%;
		opacity: 0;
	}
	.loaded .still {
		opacity: 1;
	}
	/* An upright screen sees part of the neighbouring frames in the gate. */
	@media (max-aspect-ratio: 100/156) {
		.negative::before, .negative::after {
			content: '';
			position: absolute;
			width: 100%;
			height: 100%;
			top: calc(-100% - 12px);
			background: linear-gradient(transparent 65%, #070c0dcd), var(--negative) center / cover;
			opacity: .6;
		}
		.negative::after {
			top: calc(100% + 12px);
			background-image: linear-gradient(#070c0dcd, transparent 35%), var(--negative);
		}
	}
	@media (min-aspect-ratio: 2/1) {
		.negative {
			top: 46%;
		}
	}
	.moving.loaded .negative {
		animation: arrive 1250ms var(--cut) both;
	}
	.moving.loaded.back .negative {
		animation-name: leave;
	}
	@keyframes leave {
		0% { opacity: 0; transform: scale(1.5); }
		24% { opacity: 1; }
		100% { transform: scale(1); }
	}
	/* Where it is cropped at the sides, the rest of the picture is a push away. */
	@media (max-aspect-ratio: 4/3) {
		.room:not(.contact) .aperture {
			overflow: auto clip;
			scrollbar-width: none;
			overscroll-behavior: contain;
		}
		.room:not(.contact) .negative {
			left: 0;
			translate: 0 -50%;
		}
	}
	@keyframes arrive {
		0% { opacity: 0; transform: scale(1.16); }
		24% { opacity: 1; }
		100% { transform: scale(1); }
	}
	.ray {
		width: min(45vw, 56vh);
		aspect-ratio: 1;
		position: absolute;
		left: 0;
		top: 0;
		translate: -50% -50%;
		pointer-events: none;
		background: radial-gradient(closest-side, #ffd39628, transparent);
		opacity: 0;
		transition: opacity .25s;
	}
	@media (hover: hover) {
		.moving .aperture:hover ~ .ray { opacity: 1; }
	}
	.exposure > * {
		position: absolute;
		pointer-events: none;
		translate: -50% -50%;
	}
	i {
		width: 3px;
		height: 3px;
		border-radius: 50%;
		background: #ffde9e;
		animation: mote 8s linear infinite;
	}
	i:nth-child(3n) {
		width: 5px;
		height: 5px;
		background: var(--gold);
		animation-duration: 5.5s;
	}
	@keyframes mote {
		0%, 100% { opacity: 0; }
		36% { opacity: .8; }
		50% { transform: translate(20px, -42px); }
		80% { opacity: .25; }
		100% { transform: translate(8px, -84px); }
	}

	@keyframes glow { from { opacity: .35; } to { opacity: .9; } }
	.negative :global(.prop) {
		position: absolute;
		translate: -50% -50%;
		touch-action: none;
		min-width: 44px;
		min-height: 44px;
		-webkit-tap-highlight-color: transparent;
	}
	.negative :global(.prop:hover) {
		background-color: transparent;
		background-image: radial-gradient(closest-side, #ffdca629, transparent);
	}
	.negative :global(.prop:focus-visible) {
		outline-offset: 1px;
	}
	.negative :global(img) {
		-webkit-user-drag: none;
		pointer-events: none;
	}
	.room:not(.moving) .negative :global(*),
	.room:not(.moving) .negative :global(*::before),
	.room:not(.moving) .negative :global(*::after) {
		animation: none !important;
		transition: none !important;
	}
	.signature, .retry {
		position: absolute;
		display: flex;
		align-items: center;
		min-height: 44px;
		gap: .4em;
		left: max(1.3rem, env(safe-area-inset-left));
		bottom: max(1rem, env(safe-area-inset-bottom));
		font-weight: 700;
		font-size: clamp(1.05rem, 1.4vw, 1.4rem);
		color: var(--cream);
		text-underline-offset: .24em;
		text-shadow: 0 1px 5px #031918, 0 1px 2px #031918;
	}
	.signature span { font-weight: 500; }
	.signature::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: -2rem -5rem -2rem -2rem;
		background: radial-gradient(ellipse at 30% 65%, #061719cd, transparent 70%);
		pointer-events: none;
	}
	.signature { isolation: isolate; }
	.moving .signature { animation: ink .55s both; }
	@keyframes ink { from { opacity: 0; } }
	@media (max-height: 520px) {
		.signature { bottom: .1rem; left: .8rem; }
	}
</style>
