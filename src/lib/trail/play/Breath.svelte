<script lang="ts">
	// In for four, out for six, three times. Holding is breathing in; whoever only presses once
	// breathes along with it.
	import { onDestroy } from 'svelte';
	import { t } from '#lib/i18n';
	import { focus, type Journal } from './journal.svelte';
	import { bowl } from './sound.svelte';

	let { journal, done }: { journal: Journal; done: () => void } = $props();
	let full = $state(0);
	let rounds = $state(0);
	let phase = $state<'rest' | 'in' | 'out'>('rest');
	/** It goes on by itself. */
	let alone = false;
	let deep = 0;
	let since = 0;
	let frame = 0;
	let last = 0;
	onDestroy(() => cancelAnimationFrame(frame));

	function run(now: number) {
		const dt = Math.min(0.1, (now - last) / 1000);
		last = now;
		if (phase === 'in') {
			full = Math.min(1, full + dt / 4);
			deep = Math.max(deep, full);
			if (alone && full === 1) phase = 'out';
		} else if (phase === 'out') {
			full = Math.max(0, full - dt / 6);
			if (!full) {
				// Nobody is measuring: three quarters of a breath is a breath.
				if (deep > 0.7) {
					rounds++;
					bowl();
				}
				deep = 0;
				if (rounds >= 3) return done();
				phase = alone ? 'in' : 'rest';
			}
		}
		if (phase !== 'rest') frame = requestAnimationFrame(run);
	}
	function hold() {
		const resting = phase === 'rest';
		alone = false;
		phase = 'in';
		since = last = performance.now();
		if (!resting) return;
		bowl(0.08);
		frame = requestAnimationFrame(run);
	}
	function let_go() {
		if (phase !== 'in' || alone) return;
		if (performance.now() - since < 450) alone = true;
		else phase = 'out';
	}
	const key = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';
</script>

<button
	type="button"
	class={['prop', 'breath', { called: journal.hint === 'breath' }]}
	aria-label={t('object.breath')}
	{@attach focus}
	style:--full={full}
	onpointerdown={(event) => {
		if (event.button) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		hold();
	}}
	onpointerup={let_go}
	onpointercancel={let_go}
	onkeydown={(event) => {
		if (!key(event)) return;
		event.preventDefault();
		if (!event.repeat) hold();
	}}
	onkeyup={(event) => {
		if (!key(event)) return;
		event.preventDefault();
		let_go();
	}}
	onclick={(event) => {
		// A screen reader presses without holding.
		if (event.detail || phase !== 'rest') return;
		hold();
		alone = true;
	}}
>
	<span class="air"></span><span class="rim"></span>
	<span class="count">{#each [0, 1, 2] as n (n)}<i class={{ on: n < rounds }}></i>{/each}</span>
</button>

<style>
	.breath {
		left: 49.3%;
		top: 47%;
		width: calc(var(--h) * 0.66);
		aspect-ratio: 1;
		border-radius: 50%;
		cursor: grab;
	}
	.air,
	.rim {
		position: absolute;
		inset: 0;
		border-radius: 50%;
	}
	.rim {
		border: 2px solid #ffe7b980;
	}
	.air {
		scale: calc(0.34 + 0.66 * var(--full));
		border: 2px solid #ffe7b9;
		background: radial-gradient(closest-side, #ffb95a22, #ffb95a66);
		mix-blend-mode: screen;
		opacity: calc(0.55 + 0.45 * var(--full));
	}
	.count {
		position: absolute;
		left: 0;
		right: 0;
		bottom: -7%;
		display: flex;
		justify-content: center;
		gap: 1rem;
	}
	i {
		width: 0.8rem;
		aspect-ratio: 1;
		border-radius: 50%;
		border: 2px solid #ffe7b9;
	}
	.on {
		background: #ffc76a;
		box-shadow: 0 0 1rem #ffb95a;
	}
</style>
