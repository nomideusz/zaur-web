<script lang="ts">
	// Kino: the same few films as twelve ticket sites write them, and the one timetable they
	// add up to. Every line passed over is tidied by the product's own kind of rule (rules.ts)
	// and lands on the film it names.
	import { i18n, list, t } from '#lib/i18n';
	import { tidy } from './rules';
	import { again, solve } from './solved.svelte';
	import { reducedMotion, whenSeen } from './view';

	const id = 'kino';
	const films = list(`play.${id}.films`);
	const loud = (s: string) => s.toLocaleUpperCase(i18n.locale);
	// Polish ticket sites, so the notes round a title are Polish in every language.
	const lines = (
		[
			['17:30', `${loud(films[0])} 2D DUBBING`],
			['20:15', `${films[1]} - napisy`],
			['18:00', `DKF: ${films[2]}`],
			['19:45', `${films[0]} (2D, Dub)`],
			['16:10', `„${films[3]}” 2D NAP`],
			['21:00', `${loud(films[2])} | NAPISY PL`],
			['11:00', `PORANEK – ${loud(films[4])}`],
			['18:20', `${films[3]} [2D] lektor`],
			['20:40', `KINO SENIORA: ${films[0]}`],
			['17:00', `${loud(films[1])} 3D / NAPISY`],
			['13:15', `${films[4]} 2D, dubbing PL`],
			['21:30', `${films[3]} IMAX 2D napisy`]
		] as const
	).map(([time, raw], i) => ({ time, raw, film: tidy(raw), i }));
	const same = (a: string, b: string) => a.toLocaleLowerCase(i18n.locale) === b.toLocaleLowerCase(i18n.locale);
	const table = films.map((name) => ({ name, times: lines.filter((l) => same(l.film, name)).sort((a, b) => a.time.localeCompare(b.time)) }));

	let read = $state(lines.map(() => false));
	let last = $state(-1);
	const count = $derived(read.filter(Boolean).length);

	function take(i: number, hand = true) {
		if (hand) stop();
		if (read[i]) return;
		read[i] = true;
		last = i;
		if (hand) judge();
	}
	const judge = () => count === lines.length && solve(id, t(`play.${id}.won`, { lines: lines.length, films: films.length }));

	/** Reads on down the list, `n` lines or to its end. */
	let stop = () => {};
	function run(n: number, ms: number, then = () => {}) {
		stop();
		const timer = setInterval(() => {
			const next = read.indexOf(false);
			if (next >= 0 && n-- > 0) take(next, false);
			else {
				clearInterval(timer);
				then();
			}
		}, ms);
		stop = () => clearInterval(timer);
		return stop;
	}
	/** All at once for a visitor who asked for less motion. */
	function finish() {
		stop();
		if (reducedMotion()) {
			read = lines.map(() => true);
			judge();
		} else run(lines.length, 90, judge);
	}
	function mess() {
		stop();
		read = lines.map(() => false);
		last = -1;
		again(id);
	}
	/** A finger drawn down the lines keeps hold of the first one: look under it instead. */
	const under = (e: PointerEvent) => {
		const i = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-line]')?.dataset.line;
		if (i !== undefined) take(+i);
	};
	const demo = whenSeen((still) => {
		if (still) {
			for (const i of [0, 1, 2]) take(i, false);
			return;
		}
		return run(3, 420);
	});
</script>

<div class="reader" {@attach demo}>
	<div class="raw">
		<p class="head"><b>{t(`play.${id}.raw`)}</b></p>
		<!-- Pointing is enough, a tap or a press does the same. -->
		<ul onpointermove={under}>
			{#each lines as l (l.i)}
				<li>
					<button type="button" data-line={l.i} class:done={read[l.i]} aria-pressed={read[l.i]} onclick={() => take(l.i)}><span>{l.time}</span> <span class="title">{l.raw}</span></button>
				</li>
			{/each}
		</ul>
	</div>
	<div class="clean">
		<p class="head">
			<b>{t(`play.${id}.clean`)}</b>
			<!-- One button with two jobs, so the keyboard keeps its place. -->
			<button type="button" class="tap" onclick={() => (count < lines.length ? finish() : mess())}>{t(count < lines.length ? `play.${id}.rest` : `play.${id}.again`)}</button>
		</p>
		<ul>
			{#each table as f (f.name)}
				<li class:known={f.times.some((l) => read[l.i])}>
					<b>{f.name}</b>
					<span class="times">
						{#each f.times as l (l.i)}<span class="time" class:in={read[l.i]} class:last={last === l.i}>{l.time}</span>{/each}
					</span>
				</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	.reader {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
	}
	.raw,
	.clean {
		display: flex;
		flex-direction: column;
	}
	.raw {
		border-right: var(--rule) solid var(--ink);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.1rem;
		padding: 0.35rem 1vw;
		border-bottom: var(--rule) solid var(--ink);
	}
	ul {
		flex: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-auto-rows: minmax(0, 1fr);
	}
	.raw ul {
		touch-action: pan-y;
	}
	.raw li {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.raw li + li {
		border-top: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
	}
	.raw button {
		display: flex;
		align-items: center;
		gap: 0.8vw;
		min-height: 2.25rem;
		padding: 0 1vw;
		border: 0;
		background: none;
		color: inherit;
		font-size: max(0.9375rem, 1.1vw);
		line-height: 1.1;
		text-align: left;
		font-variant-numeric: tabular-nums;
		cursor: crosshair;
	}
	.raw .title {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.raw .done {
		background: var(--ink);
		color: color-mix(in srgb, var(--paper) 72%, var(--ink));
	}
	.raw button:focus-visible {
		outline-offset: -3px;
	}
	.raw .done:focus-visible {
		outline-color: var(--orange);
	}
	.clean {
		background: var(--paper);
	}
	.clean li {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 0.35rem;
		padding: 0.5rem 1vw;
	}
	.clean li + li {
		border-top: var(--rule) solid var(--ink);
	}
	.clean li b {
		visibility: hidden;
		font-weight: 800;
		font-size: max(1.375rem, 2.3vw);
		line-height: 1;
		letter-spacing: -0.035em;
	}
	.clean .known b {
		visibility: visible;
	}
	.times {
		display: flex;
		gap: 0.4rem;
	}
	.time {
		visibility: hidden;
		padding: 0.05rem 0.45rem;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		font-weight: 700;
		font-size: 0.9375rem;
		font-variant-numeric: tabular-nums;
	}
	.in {
		visibility: visible;
	}
	.last {
		background: var(--orange);
	}
	@media (max-width: 900px) {
		.reader {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The timetable first, or a thumb on the mess would never see it fill. */
		.raw {
			border-right: 0;
		}
		.clean {
			order: -1;
			border-bottom: var(--rule) solid var(--ink);
		}
		.head,
		.raw button,
		.clean li {
			padding-inline: var(--gutter);
		}
		.raw button {
			gap: 0.75rem;
		}
		.clean li {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			gap: 0.75rem;
			min-height: 2.25rem;
			padding-block: 0.25rem;
		}
		.clean li b {
			font-size: 1.125rem;
		}
		.time {
			padding-inline: 0.3rem;
			font-size: 0.8125rem;
		}
		.times {
			gap: 0.25rem;
		}
	}
</style>
