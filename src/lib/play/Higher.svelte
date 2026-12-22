<script lang="ts">
	// Kruk: two towns, and in which does a square metre cost more? The towns and their medians
	// are the product's own, read from its public figures when the page was built. Every town
	// guessed joins the skyline.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { i18n, t } from '#lib/i18n';
	import type { Medians } from '#lib/server/medians';
	import { again, solve } from './solved.svelte';
	import { dayOf, reducedMotion, tween, whenSeen } from './view';

	let { medians }: { medians: Medians } = $props();

	const id = 'kruk';
	const GOAL = 3;
	const intl = intlLocale(i18n.locale);
	const num = new Intl.NumberFormat(intl);
	const towns = $derived(medians.towns);
	const top = $derived(Math.max(...towns.map((c) => c.ppm)));

	// A big city everyone has heard of to start with, then any order but twice the same.
	let line = $state<number[]>([]);
	const start = $derived(Math.max(0, towns.findIndex((c) => c.name === 'Kraków')));
	const known = $derived(line.length ? line : [start]);
	let next = $state(-1);
	let asked = $derived(next < 0 ? towns.findIndex((c) => c.name === 'Zakopane' || c.ppm !== towns[start].ppm) : next);
	let streak = $state(0);
	let best = $state(0);
	let height = $state(0);
	let verdict = $state<'' | 'right' | 'wrong'>('');
	let first = $state(1);

	const last = $derived(towns[known.at(-1)!]);
	const there = $derived(towns[asked]);

	function draw() {
		// Never a near tie, which would be a coin, and wide apart until there is a run to lose.
		const apart = streak > 1 ? 0.06 : streak ? 0.12 : 0.2;
		const seen = new Set([...known.slice(-6), asked]);
		const from = towns[asked];
		const fair = towns.map((_, i) => i).filter((i) => !seen.has(i) && Math.abs(towns[i].ppm - from.ppm) / from.ppm > apart);
		return fair[Math.floor(Math.random() * fair.length)] ?? start;
	}

	let stop = () => {};
	/** `dearer`: the town asked about was picked, not the one already standing. */
	function guess(dearer: boolean) {
		if (verdict) return;
		stop();
		const right = dearer === there.ppm > last.ppm;
		verdict = right ? 'right' : 'wrong';
		stop = tween(
			reducedMotion() ? 1 : 650,
			(p) => (height = p),
			() => {
				if (right) {
					streak++;
					best = Math.max(best, streak);
					if (streak >= GOAL) solve(id, t(`play.${id}.won`, { n: streak }));
				} else {
					streak = 0;
					again(id);
				}
				const timer = setTimeout(
					() => {
						const n = draw();
						line = right ? [...known, asked].slice(-7) : [asked];
						next = n;
						height = 0;
						verdict = '';
					},
					right ? 1200 : 1900
				);
				stop = () => clearTimeout(timer);
			}
		);
	}
	const demo = whenSeen((still) => {
		if (still) return;
		first = 0;
		const end = tween(900, (p) => (first = p));
		return () => {
			end();
			stop();
		};
	});
</script>

<div class="higher" {@attach demo}>
	<div class="sky">
		{#each known as i, k (i)}
			{@const c = towns[i]}
			<div class="tower" class:old={k < known.length - 1} style:--h={(c.ppm / top) * (k === 0 && line.length === 0 ? first : 1)}>
				<p><b>{num.format(Math.round(c.ppm * (line.length ? 1 : first)))}</b> <span>{c.name}</span></p>
				<i></i>
			</div>
		{/each}
		<div class="tower asked {verdict}" style:--h={(there.ppm / top) * height}>
			<p><b>{verdict ? num.format(Math.round(there.ppm * height)) : '?'}</b> <span>{there.name}</span></p>
			<i></i>
		</div>
	</div>
	<div class="ask">
		<p id="{id}-q">{verdict ? t(`play.${id}.${verdict}`, { name: (there.ppm > last.ppm ? there : last).name }) : t(`play.${id}.ask`)}</p>
		<p class="streak">{best < GOAL ? t(`play.${id}.goal`, { n: streak, goal: GOAL }) : t(`play.${id}.streak`, { n: streak, best })}</p>
		<div role="group" aria-labelledby="{id}-q">
			<button type="button" onclick={() => guess(false)} aria-disabled={!!verdict}>{last.name}</button>
			<button type="button" onclick={() => guess(true)} aria-disabled={!!verdict}>{there.name}</button>
		</div>
	</div>
	<p class="sr" role="status">{verdict && height === 1 ? `${t(`play.${id}.${verdict}`, { name: (there.ppm > last.ppm ? there : last).name })} ${there.name}: ${num.format(there.ppm)} zł/m²` : ''}</p>
	<p class="source">{t(`play.${id}.source`, { date: dayOf(medians.read, intl) })}</p>
</div>

<style>
	.higher {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto auto;
		padding-top: 1.4vw;
	}
	.sky {
		display: flex;
		align-items: stretch;
		gap: 0.5vw;
		min-height: 18rem;
		padding-inline: 1.4vw;
		border-bottom: var(--rule-heavy) solid var(--ink);
		overflow: hidden;
	}
	/* A town is a tower as tall as its square metre is dear, its name over the roof. All
	   stand full height and slide down behind the ground line, so growing moves no layout. */
	.tower {
		--roof: 6.5vw;
		transform: translateY(calc((100% - var(--roof)) * (1 - var(--h))));
		flex: 5 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		line-height: 1;
	}
	.old {
		flex-grow: 1;
	}
	.tower i {
		height: calc(100% - var(--roof));
		background: var(--orange);
	}
	.tower p {
		display: flex;
		flex-direction: column;
		gap: max(0.3rem, 0.5vw);
		padding-bottom: 0.5vw;
		white-space: nowrap;
	}
	.tower b {
		font-weight: 800;
		font-size: max(1.75rem, 4vw);
		letter-spacing: -0.045em;
	}
	.tower span {
		font-weight: 700;
		font-size: max(1rem, 1.6vw);
		letter-spacing: -0.02em;
	}
	.old p {
		visibility: hidden;
	}
	.old i {
		background: var(--ink);
	}
	.asked i {
		background: var(--lilac);
	}
	.right i {
		background: var(--orange);
	}
	.wrong i {
		background: var(--ink);
	}
	.ask {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0.5rem 2vw;
		align-items: center;
		padding: 1vw 1.4vw 0.4vw;
	}
	.ask > p:first-child {
		font-weight: 800;
		font-size: max(1.25rem, 2vw);
		line-height: 1.05;
		letter-spacing: -0.03em;
	}
	.ask div {
		display: flex;
		gap: 0.6vw;
	}
	button {
		min-height: 3rem;
		padding: 0 1.4vw;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		background: var(--ink);
		color: var(--paper);
		font-weight: 800;
		font-size: max(1.125rem, 1.6vw);
		letter-spacing: -0.02em;
		cursor: pointer;
	}
	button:hover {
		background: var(--orange);
		color: var(--ink);
	}
	button[aria-disabled='true'] {
		background: none;
		color: var(--ink);
		cursor: default;
	}
	.ask div {
		grid-area: 1 / 2 / span 2;
	}
	.streak {
		font-variant-numeric: tabular-nums;
	}
	.source {
		padding: 0 1.4vw 0.8rem;
		font-size: 0.8125rem;
	}
	@media (max-width: 900px) {
		.sky {
			gap: 0.5rem;
			height: 19rem;
			min-height: 0;
			padding-inline: var(--gutter);
		}
		.higher {
			padding-top: 1rem;
		}
		.tower {
			--roof: 4rem;
		}
		.ask {
			grid-template-columns: minmax(0, 1fr);
			padding: 0.9rem var(--gutter) 0.5rem;
		}
		.ask div {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 0.6rem;
		}
		.ask div {
			grid-area: auto;
		}
		.ask button {
			padding-inline: 0.5rem;
			line-height: 1.05;
			overflow-wrap: anywhere;
		}
		.source {
			margin: 0;
			padding-inline: var(--gutter);
		}
	}
</style>
