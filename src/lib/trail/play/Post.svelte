<script lang="ts">
	import { on } from 'svelte/events';
	import { t } from '#lib/i18n';
	import { focus, type Play } from './journal.svelte';
	import { clamp } from './hands';
	import Card from './Card.svelte';
	import Spot from './Spot.svelte';
	import { image } from './items';
	import { tune } from './sound.svelte';

	let { journal, discover, moving }: Play = $props();
	let open = $state(false);
	let mailed = $state(false);
	/** The letter from the house is on its way. */
	let gone = $state(false);
	let paths = $state<string[]>([]);
	let stroke = $state('');
	let pen: number | undefined;
	const ink = $derived(paths.join(' ') + stroke);
	function unfold() {
		paths = journal.postcard ? [journal.postcard] : [];
		open = true;
		mailed = false;
	}
	function mark(e: PointerEvent) {
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const x = Math.round(clamp((e.clientX - rect.x) / rect.width, .036, .964) * 900);
		const y = Math.round(clamp((e.clientY - rect.y) / rect.height, .06, .94) * 600);
		return x + ' ' + y;
	}
	function draw(e: PointerEvent) {
		if (pen !== undefined || e.button !== 0) return;
		pen = e.pointerId;
		(e.currentTarget as HTMLElement).setPointerCapture(pen);
		stroke = 'M' + mark(e) + 'l.1 0';
	}
	function lift(e: PointerEvent) {
		if (pen !== e.pointerId) return;
		pen = undefined;
		paths.push(stroke);
		stroke = '';
	}
	function stamp() {
		const x = 155 + (paths.length % 5) * 134;
		const y = 225 + (Math.floor(paths.length / 5) % 3) * 112;
		paths.push(`M${x} ${y} c-80 -52 -20 -86 0 -52 c20 -34 80 0 0 52 Z`);
	}
	function paperEvents(paper: HTMLElement) {
		// A fast pen stroke can otherwise suppress the next tap as a fling.
		const penDown = on(paper, 'touchstart', (e) => {
			if (e.cancelable) e.preventDefault();
		}, { passive: false });
		const cancel = on(paper, 'animationcancel', () => {
			if (mailed && !moving) open = false;
		});
		return () => { penDown(); cancel(); };
	}
	function send() {
		if (!ink) stamp();
		journal.postcard = ink;
		discover();
		mailed = true;
		if (!moving) open = false;
	}
</script>

{#if open}
	<div class={['writing', { mailed }]} inert={mailed}>
		<div class="desk">
			<button class="paper" type="button" onanimationend={() => { if (mailed) open = false; }}
				{@attach paperEvents} aria-label={t('object.draw')} {@attach focus} onpointerdown={draw}
				onpointermove={(e) => { if (pen === e.pointerId) stroke += 'L' + mark(e); }}
				onlostpointercapture={lift} onpointerup={lift} onpointercancel={lift}
				onclick={(e) => { if (!e.detail) stamp(); }}>
				<Card {ink} />
			</button>
			<div class="tools">
				<button type="button" disabled={!paths.length} aria-label={t('object.undo')} onclick={() => paths.pop()}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 10l6 6M4 10h10c9 0 8 10 2 10h-5" /></svg>
				</button>
				<button type="button" aria-label={t('object.stamp')} onclick={stamp}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z"/></svg>
				</button>
				<button class="send" type="button" aria-label={t('object.send')} onclick={send}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 10 20-8-7 20-4-9-9-3Zm9 3L22 2"/></svg>
				</button>
			</div>
		</div>
	</div>
{:else}
	<button class="prop seal" type="button" aria-label={t('object.zaur')} onclick={unfold} {@attach focus}></button>
	<Spot at={[50.1, 96, 24, 9]} {journal} does="unlock" to="desk" label={journal.did('unlock') ? t('door.desk') : t('object.keyhole')} />
	{#if journal.due('post') && journal.pocket.includes('letter')}
		<Spot at={[35.6, 57, 13, 34]} {journal} does="post" label={t('object.post')} press={() => ((gone = true), tune(9))} />
	{/if}
	{#if gone && moving}<img class="gone" src={image('letter')} alt="" />{/if}
	<Spot at={[53, 23, 30, 38]} {journal} to="stairs" label={t('door.stairs')} />
{/if}

<style>
	.seal { left: 51%; top: 59%; width: 23%; height: 28%; }
	.seal::after {
		content: ''; position: absolute; inset: 20% 27%; background: var(--gold); animation: seal 2.8s ease-in-out infinite;
	}
	@keyframes seal { 0%, 100% { opacity: .05; } 60% { opacity: .67; } }
	.gone { position: absolute; left: 35.6%; top: 57%; width: 17%; translate: -50% -50%; animation: depart 1.4s cubic-bezier(.36,.03,.35,1) both; }
	.writing { position: absolute; inset: 0; display: grid; place-items: center; }
	.writing::before {
		content: ''; position: absolute; inset: 0; background: #05181973; animation: dim .42s both;
	}
	.desk {
		position: relative; width: min(91vw, 95dvh, 840px); transform-origin: 50% 70%; animation: unfold .65s var(--cut);
	}
	.paper { display: block; width: 100%; cursor: crosshair; touch-action: none; box-shadow: .1rem 1rem 3rem #180c07a3; }
	.tools { display: flex; justify-content: center; gap: .75rem; margin-top: 1rem; }
	.tools button { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: var(--forest); }
	.tools button:disabled { opacity: .55; cursor: default; }
	.tools button:hover:not(:disabled) { background: var(--pine); }
	.tools .send { background: var(--rust); }
	.tools svg { width: 23px; height: 23px; fill: none; stroke: var(--cream); stroke-width: 1.75; stroke-linejoin: round; stroke-linecap: round; }
	.mailed .paper { animation: depart 1.12s cubic-bezier(.36,.03,.35,1) both; }
	.mailed .tools { animation: fade .24s both; }
	.mailed::before { animation: fade .85s both; }
	@keyframes dim { from { opacity: 0; } }
	@keyframes fade { to { opacity: 0; } }
	@keyframes unfold {
		from { transform: translate(0, 15%) perspective(860px) rotateX(-63deg) rotateZ(-6deg) scale(.46); opacity: 0; }
		48% { opacity: 1; }
	}
	@keyframes depart {
		0% { transform: translate(0, 0) perspective(820px) rotateX(0) rotateZ(0) scale(1); }
		30% { transform: translate(0, 3dvh) perspective(820px) rotateX(42deg) rotateZ(-10deg) scale(.68); }
		77% { opacity: 1; }
		100% { transform: translate(31vw, -70dvh) perspective(820px) rotateX(65deg) rotateZ(-24deg) scale(.08); opacity: 0; }
	}
	@media (max-height: 520px) {
		.tools { margin-top: .25rem; }
		.desk { width: 85dvh; }
	}
</style>
