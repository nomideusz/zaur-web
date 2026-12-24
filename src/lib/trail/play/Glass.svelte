<script lang="ts">
	// The telescope. Nine of the stars are somebody, and have to be joined.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import { figure, strangers } from './figure';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import { join, joined } from './stars';

	let { moving, journal }: Play = $props();
	const done = $derived(journal.did('stars'));
	let path = $state.raw<number[]>([]);
	let wrong = $state(0);
	/** A point of the figure's square, in percent of the picture. */
	const place = ([x, y]: [number, number]): [number, number] => [50 + (x - 50) * 0.37, 47 + (y - 50) * 0.66];
	const sky = [...figure, ...strangers].map(place);
	const luck = (n: number, salt: number) => {
		const s = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453;
		return s - Math.floor(s);
	};
	const dust = Array.from({ length: 170 }, (_, i) => ({ x: 22 + luck(i, 1) * 56, y: luck(i, 2) * 96, r: 0.6 + 1.5 * luck(i, 3) ** 3, a: 0.25 + 0.6 * luck(i, 4) }));
	const line = $derived((done ? [...figure.keys(), 0] : path).map((i) => `${sky[i]![0] * 16.72} ${sky[i]![1] * 9.41}`).join('L'));
	/** Whoever has asked Zaur is shown the next star. */
	const shown = $derived(journal.hint !== 'stars' || done ? -1 : path.length ? figure.findIndex((_, i) => join(path, i)) : 0);

	function touch(i: number) {
		if (done) return sound.star(i);
		const next = i < figure.length ? join(path, i) : undefined;
		if (!next) {
			// The last one taken again lets it go.
			if (path.at(-1) === i) return void (path = path.slice(0, -1));
			wrong++;
			return sound.refuse();
		}
		path = next;
		sound.star(path.length - 1);
		if (joined(path) && journal.do('stars')) figure.forEach((_, k) => setTimeout(() => sound.star(k), 400 + k * 110));
	}
</script>

<Chamber id="glass" {moving}>
	<svg class={{ done, moving }} viewBox="0 0 1672 941" aria-hidden="true">
		{#each dust as { x, y, r, a }, i (i)}<circle cx={x * 16.72} cy={y * 9.41} {r} fill="#dfe9e4" opacity={a} />{/each}
		{#if line}<path d="M{line}" />{/if}
		{#each sky as [x, y], i (i)}
			<g transform="translate({x * 16.72} {y * 9.41})" class={{ taken: done ? i < 9 : path.includes(i), shown: i === shown }} style:animation-delay="{-i * 0.7}s">
				<circle r="26" class="halo" /><circle r={4.4 + 2.2 * luck(i, 7)} class="star" />
			</g>
		{/each}
	</svg>
	{#each sky as [x, y], i (i)}
		<Spot at={[x, y, 5, 9]} {journal} near={0.2} glint={false} label={t('object.star', { n: String(i + 1) })} pressed={done ? i < 9 : path.includes(i)} press={() => touch(i)} />
	{/each}
	{#key wrong}<div class={['barrel', { wrong }]}></div>{/key}
</Chamber>

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		transform: translate(calc(var(--lx, 0px) * -0.42), calc(var(--ly, 0px) * -0.42));
	}
	path {
		fill: none;
		stroke: #ffe9b8;
		stroke-width: 2.6;
		stroke-linejoin: round;
		opacity: 0.8;
	}
	.done path {
		fill: #ffd4832b;
		stroke-width: 3.4;
		opacity: 1;
		transition: fill 1.6s;
	}
	.star {
		fill: #f4f3e4;
	}
	.halo {
		fill: #cfe4e8;
		opacity: 0.06;
	}
	.taken .star {
		fill: #ffd883;
	}
	.taken .halo {
		fill: #ffca6b;
		opacity: 0.42;
	}
	.shown .halo {
		fill: #ffca6b;
		opacity: 0.8;
	}
	.moving g {
		animation: twinkle 3.4s ease-in-out infinite alternate;
	}
	@keyframes twinkle {
		from { opacity: 0.72; }
		to { opacity: 1; }
	}
	/* What is outside the glass is the inside of the tube. */
	.barrel {
		position: absolute;
		left: 50%;
		top: 47%;
		width: calc(var(--h) * 0.94);
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		pointer-events: none;
		box-shadow: inset 0 0 calc(var(--h) * 0.09) calc(var(--h) * 0.02) #010708, inset 0 0 0 2px #6b4d2555, 0 0 0 200vmax #020606;
	}
	.wrong {
		animation: nudge 0.3s;
	}
	@keyframes nudge {
		30% { transform: translateX(-0.6%); }
		70% { transform: translateX(0.6%); }
	}
</style>
