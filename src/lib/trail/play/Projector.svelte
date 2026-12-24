<script lang="ts">
	import { t } from '#lib/i18n';
	import { scenes } from '../scenes';
	import { negative } from '../rooms';
	import Sprite from '../Sprite.svelte';
	import { poses, walk } from '../frames';
	import { focus, type Play } from './journal.svelte';
	import { arrows, grip } from './hands';
	import Card from './Card.svelte';

	let { moving, discover, journal }: Play = $props();
	let showing = $state(false);
	let running = $state(false);
	let clock = $state(0);
	let held = $state(false);
	let start = 0;
	const film = $derived(['valley', ...journal.found.filter(id => id !== 'kino'), 'summit']);
	const index = $derived((Math.floor(clock) % film.length + film.length) % film.length);
	const frame = $derived(film[index]);
	const progress = $derived(clock - Math.floor(clock));
	const sky = $derived(frame === 'valley' || frame === 'summit' ? scenes[frame].art :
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
				clock += Math.min(120, now - prev) / 3700;
				prev = now;
			}
			request = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(request);
	});
</script>

{#if !showing}
	<div class="light"></div>
	<button type="button" class="prop projector" aria-label={t('object.kino')} {@attach focus} {@attach reel}
		onkeydown={(e) => arrows(e, (d) => { advance(d); project(); })}></button>
{:else}
	<div class="theatre">
		<button class="house" type="button" aria-label={t('object.booth')} onclick={() => showing = false}>
			<img src={negative('theater')} alt="" />
		</button>
		<button class={['screen', { live: running && moving }]} type="button" aria-label={t('object.reel')}
			{@attach focus} {@attach screen} onkeydown={(e) => arrows(e, advance)}>
			{#if frame === 'zaur' && journal.postcard}
				<Card ink={journal.postcard} />
			{:else}
				<img src={sky} alt="" />
			{/if}
			<span class="actor" style:left="{progress * 102 - 6}%">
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
	.house { position: absolute; inset: 0; width: 100%; height: 100%; cursor: zoom-out; }
	.theatre img { width: 100%; height: 100%; display: block; object-fit: cover; }
	.screen {
		position: absolute; left: 18.6%; top: 16.4%; width: 62%; height: 51.8%;
		overflow: hidden; mix-blend-mode: multiply; touch-action: none; cursor: ew-resize;
	}
	.screen img { filter: sepia(.17); opacity: .9; }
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
