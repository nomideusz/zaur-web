<script lang="ts">
	import { t } from '#lib/i18n';
	import { scenes } from '../scenes';
	import { negative } from '../rooms';
	import Sprite from '../Sprite.svelte';
	import { poses, walk } from '../frames';
	import { focus, type Play } from './journal.svelte';
	import { arrows, grip } from './hands';
	import Card from './Card.svelte';
	import { figure, outline } from './figure';
	import Spot from './Spot.svelte';

	let { moving, discover, journal }: Play = $props();
	let showing = $state(false);
	let running = $state(false);
	let clock = $state(0);
	let held = $state(false);
	let start = 0;
	/** By night there is no film in it, until somebody brings one. */
	const empty = $derived((journal.night || journal.pocket.includes('reel')) && journal.due('film'));
	const film = $derived([...(journal.did('film') ? ['stars'] : []), 'valley', ...journal.found.filter(id => id !== 'kino' && id !== 'stars'), 'summit']);
	const index = $derived((Math.floor(clock) % film.length + film.length) % film.length);
	const frame = $derived(film[index]);
	const progress = $derived(clock - Math.floor(clock));
	const sky = $derived(frame === 'stars' ? '' : frame === 'valley' || frame === 'summit' ? scenes[frame].art :
		negative(frame === 'kruk' && journal.moonlit ? 'night' : frame === 'szkolyjogi' && journal.twilight ? 'dusk' : frame));

	function project() {
		discover();
		showing = true;
		running = true;
	}
	function advance(d: number) {
		clock = Math.floor(clock) + d + .18;
		running = false;
	}
	const reel = grip({
		move: (_, __, d) => clock += d / 180,
		end: (_, dragged) => { if (dragged) project(); },
		tap: project
	});
	const screen = grip({
		start: () => { held = true; start = clock; },
		move: (at, from) => clock = start + (from.x - at.x) * film.length,
		end: (_, dragged) => { held = false; if (dragged) running = false; },
		tap: () => {
			if (!moving) advance(1);
			else running = !running;
		}
	});

	$effect(() => {
		if (!moving || !running || held || !showing) return;
		let prev = performance.now();
		let request = requestAnimationFrame(function tick(now) {
			if (now - prev > 48) {
				clock += Math.min(120, now - prev) / (frame === 'stars' ? 15000 : 3700);
				prev = now;
			}
			request = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(request);
	});
</script>

{#if !showing}
	<div class="light"></div>
	{#if empty}
	<Spot at={[47, 45, 40, 80]} {journal} does="film" label={t('object.arm')} press={() => ((clock = 0), project())} />
	{:else}
	<button type="button" class="prop projector" aria-label={t('object.kino')} {@attach focus} {@attach reel}
		onkeydown={(e) => arrows(e, (d) => { advance(d); project(); })}></button>
	{/if}
	<Spot at={[88.5, 38, 21, 62]} {journal} to="wings" label={t('door.wings')} />
{:else}
	<div class="theatre">
		<button class="house" type="button" aria-label={t('object.booth')} onclick={() => showing = false}>
			<img src={negative('theater')} alt="" />
			{#if journal.night}<i class="nobody" style:background-image="url({negative('theater')})"></i>{/if}
		</button>
		<button class={['screen', { live: running && moving }]} type="button" aria-label={t('object.reel')}
			{@attach focus} {@attach screen} onkeydown={(e) => arrows(e, advance)}>
			{#if frame === 'stars'}
				<!-- Somebody in nine stars, joined one after another. -->
				<svg class={['stars', { live: moving }]} viewBox="-55 -4 210 108" aria-hidden="true">
					{#key index}<path d={outline} pathLength="1" />{/key}
					{#each figure as [x, y], i (i)}<circle cx={x} cy={y} r="1.9" />{/each}
				</svg>
			{:else if frame === 'zaur' && journal.postcard}
				<Card ink={journal.postcard} />
			{:else}
				<img src={sky} alt="" />
			{/if}
			<span class="actor" hidden={frame === 'stars'} style:left="{progress * 102 - 6}%">
				<Sprite flat pose={!moving || !running ? poses.look_up : walk[1 + Math.floor(progress * 20) % 2]} />
			</span>
			<span class="grain"></span>
		</button>
	</div>
{/if}

<style>
	.projector { left: 48.5%; top: 45%; width: 37%; height: 83%; cursor: ew-resize; }
	.light {
		position: absolute; left: 40.3%; top: 57.7%; width: 24%; aspect-ratio: 1;
		translate: -50% -50%; background: var(--gold); animation: flicker .44s steps(4) infinite alternate;
	}
	@keyframes flicker { from { opacity: .46; } to { opacity: .95; } }
	.theatre {
		position: absolute; left: 50%; top: 50%; width: min(var(--w), 149vw); aspect-ratio: 1.7769;
		translate: -50% -50%; box-shadow: 0 0 0 110vmax #041012; animation: cut .7s var(--cut);
	}
	@keyframes cut { from { opacity: .08; scale: .92; } }
	/* By night the chair in the middle is as empty as the one beside it. */
	.nobody {
		position: absolute; left: 43.4%; top: 71%; width: 13.4%; height: 21%;
		background-size: calc(100% / .134) calc(100% / .21); background-position: calc((.434 + .1345) / (1 - .134) * 100%) calc(.71 / (1 - .21) * 100%);
		mask-image: linear-gradient(90deg, transparent, black 7% 93%, transparent), linear-gradient(transparent, black 6%); mask-composite: intersect;
	}
	.house { position: absolute; inset: 0; width: 100%; height: 100%; cursor: zoom-out; }
	.theatre img { width: 100%; height: 100%; display: block; object-fit: cover; }
	.screen {
		position: absolute; left: 18.6%; top: 16.4%; width: 62%; height: 51.8%;
		overflow: hidden; mix-blend-mode: multiply; touch-action: none; cursor: ew-resize;
	}
	.screen img { filter: sepia(.17); opacity: .9; }
	.stars { position: absolute; inset: 0; width: 100%; height: 100%; fill: #3a1c10; stroke: none; background: #f0d3a355; }
	.stars path { fill: none; stroke: #3a1c10; stroke-width: .9; stroke-linejoin: round; }
	.stars.live path { stroke-dasharray: 1; animation: join 11s linear both; }
	@keyframes join { from { stroke-dashoffset: 1; } }
	.actor[hidden] { display: none; }
	.screen:focus-visible { outline-color: #582615 !important; }
	.actor { display: block; position: absolute; bottom: 4%; width: 9%; color: #141412; }
	.grain {
		position: absolute; inset: 0; box-shadow: inset 0 0 2.3rem #512f1966;
		background: repeating-linear-gradient(transparent 0 2px, #2d211214 2px 3px);
	}
	.live .grain { animation: flicker .33s steps(4) infinite alternate; }
	.screen :global(.paper) { position: absolute; inset: 0; height: 100%; }
	.screen :global(.paper svg) { height: 100%; }
</style>
