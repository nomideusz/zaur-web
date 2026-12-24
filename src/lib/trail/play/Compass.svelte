<script lang="ts">
	import { t } from '#lib/i18n';
	import { negative, warm } from '../rooms';
	import { focus, type Play } from './journal.svelte';
	import { visit } from './go';
	import { arrows, grip } from './hands';

	import Spot from './Spot.svelte';
	let { discover, journal }: Play = $props();
	const points = ['szkolyjogi', 'kruk', 'kino', 'festivals', 'fixtar', 'kompi', 'zaur'];
	let turn = $state(0);
	let set = $state(false);
	let holding = $state(false);
	const step = 360 / points.length;
	const nearest = $derived(Math.round(turn / step));
	const place = $derived(points[((nearest % points.length) + points.length) % points.length]);
	function settle(n: number) {
		turn = n * step;
		set = true;
		discover();
		warm(place);
	}
	const needle = grip({
		start: () => holding = true,
		move: (_, __, angle) => { turn += angle; },
		end: (_, drag) => { holding = false; if (drag) settle(nearest); },
		tap: () => settle(nearest + 1)
	});
	function travel() {
		void visit(place);
	}
</script>

<div class={['dial', { holding }]} style:rotate="{turn}deg"></div>
<button class="prop compass" type="button" aria-label={t('object.jobs')} {@attach focus} {@attach needle}
	onkeydown={(e) => arrows(e, (d) => settle(nearest + d))}></button>
{#if set}
	<button class="prop bearing" type="button" onclick={travel} aria-label={t('door.' + place)}>
		{#key place}<img src={negative(place)} alt="" />{/key}
	</button>
{/if}

{#if journal.open('glass')}<Spot at={[14.5, 46, 23, 46]} {journal} to="glass" label={t('door.glass')} />{/if}

<style>
	.dial {
		position: absolute; left: 50.07%; top: 45.7%; width: 16.4%; aspect-ratio: 1; translate: -50% -50%;
		border-radius: 50%; transition: rotate .52s var(--cut);
		background: var(--negative) calc(var(--w) * -.4187) calc(var(--h) * -.3113) / var(--w) var(--h);
	}
	.holding { transition: none; }
	.compass { left: 50%; top: 45.7%; width: 24%; height: 42%; border-radius: 50%; cursor: grab; }
	.compass:active { cursor: grabbing; }
	.bearing {
		left: 50.1%; top: 45.7%; width: 9.5%; aspect-ratio: 1; border-radius: 50%; overflow: hidden;
		outline: 2px solid #633b17; border: 3px solid #edba6d !important; cursor: zoom-in;
		box-shadow: 0 3px 8px #2b1409c7; animation: open .46s var(--cut);
	}
	img { width: 100%; height: 100%; object-fit: cover; animation: change .3s ease-out; }
	.bearing::after {
		content: ''; position: absolute; inset: 0; border-radius: 50%; box-shadow: inset 0 0 .85rem #1c1006;
		background: radial-gradient(ellipse at 29% 14%, #fff8cc70, transparent 45%);
	}
	@keyframes open { from { scale: .25; } }
	@keyframes change { from { opacity: .3; } }
</style>
