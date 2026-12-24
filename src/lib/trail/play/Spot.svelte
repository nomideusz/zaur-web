<script lang="ts">
	// A place in a room that does something: it opens into the next room, or takes or gives
	// one of the things. Where something is missing, it shows the shape of it.
	import { getContext, onDestroy, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { t } from '#lib/i18n';
	import { warm } from '../rooms';
	import { visit } from './go';
	import { image } from './items';
	import type { Journal } from './journal.svelte';
	import { route, step, type Item } from './quest';
	import * as sound from './sound.svelte';

	let { at, upright, label, journal, does, to, press, glint = true, near, pressed, called: pointed = false, class: extra, children, hold, without, onkeydown }: {
		/** Its middle, width and height in percent of the picture. */
		at: [x: number, y: number, width: number, height: number];
		/** Where its middle is on an upright screen, which shows only the middle of an old room. */
		upright?: [x: number, y: number];
		label: string;
		journal: Journal;
		/** The step of quest.ts that is done here. */
		does?: string;
		/** The room it opens into. */
		to?: string;
		/** After it has been done, or whenever nothing is asked for. */
		press?: () => void;
		glint?: boolean;
		near?: number;
		pressed?: boolean;
		/** Zaur means this place, though the step is done somewhere else in the room. */
		called?: boolean;
		class?: string;
		children?: Snippet;
		hold?: Attachment<HTMLButtonElement>;
		/** What happens when the thing it takes is not there. */
		without?: () => void;
		onkeydown?: (event: KeyboardEvent) => void;
	} = $props();

	const depth = getContext<((x: number, y: number) => number) | undefined>('near');
	const d = $derived((near ?? depth?.(at[0] / 100, at[1] / 100) ?? 0.62) - 0.62);
	/** Zaur has been asked, and this is the way. */
	const called = $derived(pointed || !!journal.hint && (does === journal.hint || (!!to && journal.open(to) && route(step[journal.hint]!.room).includes(to))));
	let place: HTMLButtonElement;
	let missing = $state<Item>();
	let quiet: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(quiet));

	/** The shape of what is not here. */
	export function ask(item: Item) {
		missing = item;
		journal.heard = `${t('hint.missing')} ${t('item.' + item)}.`;
		sound.refuse();
		clearTimeout(quiet);
		quiet = setTimeout(() => (missing = undefined), 2600);
	}
	export function tap() {
		if (does && journal.due(does)) {
			const { needs, gives } = step[does]!;
			if (!journal.do(does)) {
				without?.();
				return needs && ask(needs);
			}
			missing = undefined;
			if (gives) journal.heard = `${t('hint.found')} ${t('item.' + gives)}.`;
			if (gives) sound.take();
			else sound.click();
			press?.();
			return;
		}
		if (to && journal.open(to)) {
			sound.slide();
			void visit(to, place);
			return;
		}
		press?.();
	}
</script>

<button
	type="button"
	bind:this={place}
	class={['prop', 'spot', extra, { glint, called, up: upright }]}
	style:--x="{at[0]}%"
	style:--y="{at[1]}%"
	style:--ux="{upright?.[0] ?? at[0]}%"
	style:--uy="{upright?.[1] ?? at[1]}%"
	style:width="{at[2]}%"
	style:height="{at[3]}%"
	style:--near={d.toFixed(3)}
	aria-label={label}
	aria-pressed={pressed}
	onpointerenter={() => to && journal.open(to) && warm(to)}
	onfocus={() => to && journal.open(to) && warm(to)}
	onclick={hold ? undefined : tap}
	{onkeydown}
	{@attach hold}
>
	{@render children?.()}
	{#if missing}
		{#key missing}<span class="missing"><img src={image(missing)} alt="" /></span>{/key}
	{/if}
</button>

<style>
	.spot {
		left: var(--x);
		top: var(--y);
		transform: translate(calc(var(--lx, 0px) * var(--near)), calc(var(--ly, 0px) * var(--near)));
	}
	/* An upright screen begins at the middle of the picture. */
	@media (max-aspect-ratio: 1/1) {
		.up {
			left: var(--ux) !important;
			top: var(--uy) !important;
		}
	}
	/* Now and then something catches the light. */
	.glint::after,
	.called::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		translate: -50% -50%;
		width: clamp(22px, 5vmin, 48px);
		aspect-ratio: 1;
		opacity: 0;
		pointer-events: none;
		background:
			radial-gradient(closest-side, #fffdec 5%, #ffcd73a0 22%, transparent 90%),
			radial-gradient(closest-side, #fffcea, transparent) center / 100% 5% no-repeat,
			radial-gradient(closest-side, #fffcea, transparent) center / 5% 85% no-repeat;
		animation: glint 6s 1.6s ease-in-out infinite;
	}
	.called::after {
		animation: glint 1.5s ease-in-out infinite;
	}
	@keyframes glint {
		0%, 24%, 100% { opacity: 0; scale: 0.6; }
		9% { opacity: 1; scale: 1; }
	}
	:global(.room:not(.moving)) .called {
		outline: 2px dashed #ffd483;
	}
	.missing {
		position: absolute;
		left: 50%;
		top: 50%;
		z-index: 3;
		display: grid;
		place-items: center;
		width: clamp(76px, 16vmin, 132px);
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		background: radial-gradient(closest-side, #071d1fe8 62%, #071d1f99 80%, transparent);
		pointer-events: none;
		animation: ask 2.6s both;
	}
	.missing img {
		width: 56%;
		filter: brightness(0) invert(0.82) sepia(0.4) opacity(0.62);
	}
	@keyframes ask {
		0%, 100% { opacity: 0; scale: 0.7; }
		10%, 84% { opacity: 1; scale: 1; }
		16% { transform: translateX(-4%); }
		22% { transform: translateX(4%); }
		28% { transform: none; }
	}
</style>
