<script lang="ts">
	// One product on one screen: its name as large as the sheet allows, one sentence, a
	// dare, and a toy of the problem it had to solve. The next product's name always
	// shows at the bottom edge. Everything else waits in the sheet behind "How it's built".
	import type { Snippet } from 'svelte';
	import { host, type Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import Study from '#lib/site/Study.svelte';
	import { solved, won } from './solved.svelte';

	type Props = { w: Work; next?: Work; field: 'ground' | 'orange' | 'lilac' | 'ink'; side: 'top' | 'left' | 'right'; em: number; track?: number; live: string[]; total: number; children: Snippet };
	let { w, next, field, side, em, track = -0.045, live, total, children }: Props = $props();

	// The dare and what answers it take one place, as tall as the longer of the two, so a win
	// never moves the toy under a finger. The figures here only stand in for real ones.
	const longest = { n: 12, total: 12, lines: 14, films: 5, floor: '0.50', far: '00.0\u00a0km', record: '00.0\u00a0km' };

	let sheet: HTMLDialogElement;
	// The buttons open and shut the sheet on their own (command); older browsers get a hand.
	const by = (act: () => void) => () => {
		if (!('commandForElement' in HTMLButtonElement.prototype)) act();
	};
</script>

<section class="screen {field} {side}" id={w.id} aria-labelledby="{w.id}-name" style:--em={em} style:--track="{track}em">
	<h2 id="{w.id}-name">{w.name}</h2>
	<div class="say">
		<p class="line">{t(`play.${w.id}.line`)}</p>
		<div class="dare" class:won={won[w.id]} data-dare={t(`play.${w.id}.dare`)} data-won={t(`play.${w.id}.won`, longest)}>
			<p role="status">{won[w.id] ?? t(`play.${w.id}.dare`)}</p>
		</div>
		<p class="go">
			<a href={w.href}>{t('work.open', { host: host(w.href) })}</a>
			<button type="button" command="show-modal" commandfor="how-{w.id}" onclick={by(() => sheet.showModal())}>{t('play.how')}</button>
			<!-- It shows once there is something to go on from. Beside the toy its place is kept. -->
			<a class="next" class:ready={solved[w.id]} href="#{next?.id ?? 'more'}">{next ? t('play.next', { name: next.name }) : t('play.done')}</a>
		</p>
	</div>
	<div class="toy">{@render children()}</div>
</section>

<dialog bind:this={sheet} id="how-{w.id}" aria-labelledby="built-{w.id}" closedby="any" onclick={(e) => e.target === sheet && sheet.close()}>
	<div class="shut"><button type="button" command="close" commandfor="how-{w.id}" onclick={by(() => sheet.close())}>{t('play.close')}</button></div>
	<Study {w} {live} {total} />
</dialog>

<style>
	.screen {
		--peek: clamp(3.5rem, 11svh, 7rem);
		--pad: var(--gutter);
		--name: 34vw;
		display: grid;
		grid-template-columns: var(--name) minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
		min-height: max(34rem, 100svh - var(--bar) - var(--peek));
		border-bottom: var(--rule-heavy) solid var(--ink);
		background: var(--field);
		color: var(--on);
		overflow: clip;
	}
	.ground {
		--field: var(--ground);
		--on: var(--ink);
	}
	.orange {
		--field: var(--orange);
		--on: var(--ink);
	}
	.lilac {
		--field: var(--lilac);
		--on: var(--ink);
	}
	.ink {
		--field: var(--ink);
		--on: var(--paper);
	}
	/* The name fills its column: --em is its own width in ems. */
	h2 {
		padding: 0.09em var(--pad) 0;
		font-weight: 800;
		font-size: calc((var(--name) - 2 * var(--pad)) / var(--em));
		line-height: 0.86;
		letter-spacing: var(--track);
		white-space: nowrap;
	}
	.say {
		display: flex;
		flex-direction: column;
		padding: 2vw var(--pad) 1.4vw;
	}
	.line {
		max-width: 34ch;
		font-size: max(1.0625rem, 1.35vw);
		line-height: 1.3;
	}
	/* The dare, then what the visitor just proved, stamped in the field's opposite. Both
	   wait in the same cell unseen, which keeps it as tall as the longer one. */
	.dare {
		display: grid;
		margin: auto calc(-1 * var(--pad)) 1vw;
		padding: 1.1vw var(--pad) 1.2vw;
		font-weight: 800;
		font-size: max(1.75rem, 2.9vw);
		line-height: 1.02;
		letter-spacing: -0.035em;
	}
	.dare p,
	.dare::before,
	.dare::after {
		grid-area: 1 / 1;
		max-width: 16ch;
		text-wrap: balance;
	}
	.dare::before,
	.dare::after {
		content: attr(data-dare);
		visibility: hidden;
	}
	.dare::after {
		content: attr(data-won);
	}
	.won {
		background: var(--on);
		color: var(--field);
		animation: stamp 320ms cubic-bezier(0.2, 0, 0, 1);
	}
	@keyframes stamp {
		from {
			clip-path: inset(0 100% 0 0);
		}
	}
	.go {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.25rem;
		font-weight: 700;
	}
	.go a {
		display: inline-flex;
		align-items: center;
		min-height: 2.25rem;
	}
	/* On a line of its own: the name in it changes as other toys are finished. */
	.go .next {
		flex-basis: 100%;
		visibility: hidden;
	}
	.go .ready {
		visibility: visible;
	}
	.go button,
	.shut button {
		min-height: 2.25rem;
		padding: 0 0.8rem;
		border: var(--rule) solid currentColor;
		border-radius: 3px;
		background: none;
		color: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.go button {
		border-color: var(--on);
		background: var(--on);
		color: var(--field);
	}
	.go button:hover {
		background: none;
		color: inherit;
	}
	.screen :focus-visible {
		outline-color: var(--on);
	}
	.toy {
		position: relative;
		grid-column: 2;
		grid-row: 1 / -1;
		display: grid;
		min-width: 0;
		border-left: var(--rule-heavy) solid var(--ink);
	}
	.ink .toy {
		border-color: var(--bar-rule);
	}
	.right {
		grid-template-columns: minmax(0, 1fr) var(--name);
	}
	.right :is(h2, .say) {
		grid-column: 2;
	}
	.right .toy {
		grid-column: 1;
		border-right: var(--rule-heavy) solid var(--ink);
		border-left: 0;
	}
	.right.ink .toy {
		border-color: var(--bar-rule);
	}
	/* A long name runs across the whole sheet, and the toy stands under it. */
	.top h2 {
		grid-column: 1 / -1;
		padding-bottom: 0.13em;
		border-bottom: var(--rule-heavy) solid var(--ink);
		font-size: min((100vw - 2 * var(--pad)) / var(--em), 27svh);
	}
	.top .toy {
		grid-row: 2;
	}
	.top {
		--name: 27vw;
	}

	/* The sheet: a product's whole story, over the right of the page. */
	dialog {
		width: min(62rem, 94vw);
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0 0 0 auto;
		padding: 0;
		border: 0;
		border-left: var(--rule-heavy) solid var(--ink);
		background: var(--ground);
		color: var(--ink);
		overscroll-behavior: contain;
		transition:
			translate 220ms cubic-bezier(0.2, 0, 0, 1),
			display 220ms allow-discrete,
			overlay 220ms allow-discrete;
		translate: 100% 0;
	}
	dialog[open] {
		translate: none;
	}
	:global(html:has(dialog[open])) {
		overflow: hidden;
	}
	@starting-style {
		dialog[open] {
			translate: 100% 0;
		}
	}
	dialog::backdrop {
		background: color-mix(in srgb, var(--ink) 55%, transparent);
	}
	.shut {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		justify-content: flex-end;
		padding: 0.5rem 1rem;
		background: var(--ink);
		color: var(--paper);
	}
	.shut button:hover {
		border-color: var(--orange);
		color: var(--orange);
	}
	.shut button:focus-visible {
		outline-color: var(--orange);
	}
	@media (prefers-reduced-motion: reduce) {
		dialog {
			transition: none;
		}
		.won {
			animation: none;
		}
	}

	@media (max-width: 900px) {
		.screen,
		.right,
		.top {
			--name: 100vw;
			display: flex;
			flex-direction: column;
			min-height: 0;
		}
		h2,
		.top h2 {
			padding: max(0.12em, 0.7rem) var(--pad) 0.09em;
			border: 0;
			font-size: min((100vw - 2 * var(--pad)) / var(--em), 34vw);
		}
		.say {
			display: contents;
		}
		.line {
			max-width: 46ch;
			padding: 0.75rem var(--pad) 0;
		}
		/* It stays under the bar while the toy goes by: on a phone the two seldom fit a
		   screen together, and here is where a win is told. */
		.dare {
			position: sticky;
			top: calc(var(--bar) - 1px);
			z-index: 2;
			margin: 0.35rem 0 0;
			padding: 0.65rem var(--pad) 0.7rem;
			background: var(--field);
			font-size: clamp(1.5rem, 6.6vw, 2.25rem);
		}
		.dare.won {
			background: var(--on);
		}
		.dare p,
		.dare::before,
		.dare::after {
			max-width: none;
		}
		.toy,
		.right .toy {
			border: 0;
			border-block: var(--rule) solid var(--ink);
		}
		/* Under the toy, on a line of its own whatever it names, so it moves nothing above. */
		.go .next {
			display: none;
		}
		.go .ready {
			display: flex;
		}
		.go {
			order: 1;
			padding: 0.75rem var(--pad) 1rem;
		}
	}
	@media (pointer: coarse) {
		.go :is(a, button),
		.shut button {
			min-height: 2.75rem;
		}
	}
</style>
