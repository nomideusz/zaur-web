<script lang="ts">
	// The wireless hears every stop on the path, and between two of them somebody who hums.
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import { arrows, clamp, grip, turnTo } from './hands';
	import { image } from './items';
	import type { Play } from './journal.svelte';
	import * as sound from './sound.svelte';
	import Spot from './Spot.svelte';
	import { heart, hidden, stations } from './stations';
	import Thing from './Thing.svelte';

	let { moving, journal }: Play = $props();
	/** Where the needle is, counted in stations. */
	let at = $state(0.5);
	let turned = $state(0);
	const last = stations.length - 1;
	const tuned = $derived(Math.abs(at - Math.round(at)) < 0.09 ? Math.round(at) : -1);
	const found = $derived(Math.abs(at - hidden) < 0.09);
	/** The telegraph beside it has written down what it heard. */
	let printed = $state(false);
	const place = (n: number) => 42 + (n / last) * 516;

	function turn(by: number) {
		const to = clamp(at + by, 0, last);
		if (Math.floor(to * 4) !== Math.floor(at * 4)) sound.tick();
		turned += (to - at) * 105;
		at = to;
	}
	function settle() {
		const near = Math.round(at * 2) / 2;
		// A wheel this old catches where there is something to hear.
		if (Math.abs(near - at) < 0.2 && (Number.isInteger(near) || near === hidden)) turn(near - at);
		if (tuned >= 0) {
			stations[tuned]!.play();
			journal.heard = t(`say.${stations[tuned]!.id}`);
		} else if (found) {
			sound.tune(9, true);
			journal.heard = t('object.between') + '.';
			if (!journal.did('dial') && !printed) {
				printed = true;
				sound.reel();
				journal.heard += ` ${t('object.ticker')}.`;
				setTimeout(() => turnTo('ticker', moving), 900);
			}
		} else sound.hiss();
	}
	const knob = grip({
		move: (_, __, by) => turn(by / 105),
		end: (_, dragged) => dragged && settle(),
		tap: () => {
			turn(at >= last ? -last : Math.floor(at + 0.001) + 1 - at);
			settle();
		}
	});
</script>

<Chamber
	id="radio"
	{moving}
	dark={journal.night ? 0.42 : 0.06}
	lamps={[
		{ at: [50, 45.5, 25, 15], on: tuned >= 0 || found ? 0.55 : 0.18 },
		{ at: [38, 23, 11, 17], on: tuned >= 0 || found ? 0.7 : 0.3, flicker: true },
		{ at: [21, 21, 20, 32], on: 0.3 }
	]}
>
	<Thing at={[50.2, 45.6, 35.8]} tall={0.196}>
		<svg viewBox="0 0 600 118" aria-hidden="true">
			<path class="line" d="M30 88H570{stations.map((_, i) => `M${place(i)} 78v20`).join('')}{stations.slice(1).map((_, i) => `M${place(i + 0.5)} 84v8`).join('')}" />
			{#each stations as { id, mark }, i (id)}
				<g class={{ on: i === tuned }} transform="translate({place(i) - 20} 26) scale(1.68)"><path d={mark} /></g>
			{/each}
			{#if found}<g class="on heart" transform="translate({place(hidden) - 14} 28) scale(1.2)"><path d={heart} /></g>{/if}
			<path class="needle" d="M{place(at)} 12V106" />
		</svg>
	</Thing>
	<Thing at={[50, 64, 9.9]} tall={1}><div class="knob" style:rotate="{turned}deg"><b></b></div></Thing>
	<Spot at={[50, 64, 13, 24]} {journal} glint={!journal.did('dial') && !printed} called={journal.hint === 'dial' && !printed} label="{t('object.tuner')}. {tuned >= 0 ? t(`say.${stations[tuned]!.id}`) : found ? t('object.between') : ''}" hold={knob} class="turns" onkeydown={(e) => arrows(e, (d) => (turn(d / 2), settle()))} />

	{#if printed && !journal.did('dial')}
		<Thing at={[12.4, 80.4, 6.2]} tall={0.85}><div class={['strip', { moving }]}><img src={image('scrap')} alt="" /></div></Thing>
		<Spot at={[12.4, 78, 15, 22]} {journal} does="dial" label={t('object.ticker')} class="ticker" />
	{/if}
	<Spot at={[91, 34, 14, 62]} {journal} to="tower" label={t('door.tower')} />
</Chamber>

<style>
	svg {
		display: block;
		width: 100%;
		fill: none;
		stroke: #4a1d08;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.line {
		stroke-width: 2.4;
		opacity: 0.75;
	}
	g {
		opacity: 0.72;
	}
	.on {
		stroke: #7d1206;
		stroke-width: 2.2;
		opacity: 1;
		filter: drop-shadow(0 0 5px #fff3c4);
	}
	.needle {
		stroke: #c81f0e;
		stroke-width: 3.6;
		filter: drop-shadow(2px 1px 1px #5a1c0466);
	}
	.knob {
		position: absolute;
		inset: 0;
		border-radius: 50%;
	}
	/* The one mark on the wheel that shows it turns. */
	.knob b {
		position: absolute;
		left: 47%;
		top: 21%;
		width: 6%;
		height: 15%;
		border-radius: 40%;
		background: #3a1606;
		box-shadow: 0 1px 0 #ffd98a99;
	}
	.strip {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.strip img {
		width: 100%;
		filter: sepia(0.35) saturate(1.25) brightness(0.92);
		rotate: 180deg;
	}
	.strip.moving img {
		animation: print 1.5s steps(9);
	}
	@keyframes print {
		from { transform: translateY(100%); }
	}
</style>
