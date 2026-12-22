<script lang="ts">
	// Zaur: a model's guesses at what each mail is, surest first, and the line under which
	// the app doesn't trust them. Too low and a friend's letter is filed as a newsletter;
	// too high and everything is left for you. The app's balanced setting is 0.5.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { i18n, t } from '#lib/i18n';
	import { leastLeft, sorted } from './rules';
	import { again, solve } from './solved.svelte';
	import { tween, whenSeen } from './view';

	const id = 'zaur';
	const two = new Intl.NumberFormat(intlLocale(i18n.locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	const mails = (
		[
			[0.97, 'receipts', true],
			[0.93, 'newsletters', true],
			[0.88, 'transactions', true],
			[0.81, 'notifications', true],
			[0.7, 'receipts', true],
			[0.61, 'newsletters', true],
			[0.53, 'notifications', true],
			[0.47, 'newsletters', false],
			[0.36, 'transactions', false],
			[0.22, 'receipts', false]
		] as const
	).map(([sure, label, right], i) => ({ sure, label, right, text: t(`play.${id}.mails.${i}`) }));
	const n = mails.length;

	/** The line in rows from the top: at 7 it lies between the seventh mail and the eighth. */
	let line = $state(n);
	let dragging = $state(false);
	let body: HTMLElement;
	// Between two mails' middles the floor runs from one's certainty to the other's.
	const floor = $derived.by(() => {
		const k = Math.floor(line + 0.5);
		const a = mails[k - 1]?.sure ?? 1;
		const b = mails[k]?.sure ?? 0;
		return Math.min(1, Math.max(0, a - (a - b) * (line + 0.5 - k)));
	});
	const now = $derived(sorted(mails, floor));
	const least = leastLeft(mails);

	function judge() {
		if (!now.wrong && now.left === least) solve(id, t(`play.${id}.won`, { floor: two.format(0.5) }));
		else again(id);
	}
	const at = (e: PointerEvent) => {
		const box = body.getBoundingClientRect();
		line = Math.min(n, Math.max(0, ((e.clientY - box.top) / box.height) * n));
	};
	function drop() {
		if (!dragging) return;
		dragging = false;
		line = Math.round(line);
		judge();
	}
	function onkeydown(e: KeyboardEvent) {
		const to = { ArrowUp: line - 1, ArrowRight: line - 1, ArrowDown: line + 1, ArrowLeft: line + 1, Home: n, End: 0 }[e.key];
		if (to === undefined) return;
		e.preventDefault();
		stopDemo();
		line = Math.min(n, Math.max(0, Math.round(to)));
		judge();
	}

	let stopDemo = () => {};
	const demo = whenSeen((still) => {
		// Up a little and it stops short: one wrong label is left to find.
		if (still) {
			line = 9;
			return;
		}
		const stop = tween(900, (p) => (line = n - p));
		stopDemo = stop;
		return stop;
	});
</script>

<div class="sorter" {@attach demo}>
	<div class="body" bind:this={body}>
		<ul>
			{#each mails as m, i (i)}
				{@const trusted = m.sure >= floor}
				<li class:other={!trusted} class:wrong={trusted && !m.right}>
					<span class="text">{m.text}</span>
					<b>{t(trusted ? `play.${id}.label.${m.label}` : `play.${id}.label.other`)}</b>
					<span class="sure">{two.format(m.sure)}</span>
				</li>
			{/each}
		</ul>
		<div
			class="line"
			class:dragging
			style:top="{(line / n) * 100}%"
			style:--in={Math.max(0, 1 - line)}
			role="slider"
			tabindex="0"
			aria-label={t(`play.${id}.floor`)}
			aria-orientation="vertical"
			aria-valuemin="0"
			aria-valuemax="1"
			aria-valuenow={+floor.toFixed(2)}
			aria-valuetext="{two.format(floor)}. {t(`play.${id}.wrong`)}: {now.wrong}. {t(`play.${id}.left`)}: {now.left}"
			{onkeydown}
			onpointerdown={(e) => {
				stopDemo();
				dragging = true;
				e.currentTarget.setPointerCapture(e.pointerId);
			}}
			onpointermove={(e) => dragging && at(e)}
			onpointerup={drop}
			onpointercancel={drop}
		>
			<span>{two.format(floor)}</span>
		</div>
	</div>
	<dl>
		<div class:bad={now.wrong}><dt>{t(`play.${id}.wrong`)}</dt><dd>{now.wrong}</dd></div>
		<div><dt>{t(`play.${id}.left`)}</dt><dd>{now.left}</dd></div>
	</dl>
</div>

<style>
	.sorter {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
	}
	.body {
		position: relative;
		display: grid;
	}
	ul {
		display: grid;
		grid-auto-rows: minmax(2.4rem, 1fr);
		background: var(--paper);
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto 3rem;
		gap: 1.2vw;
		align-items: center;
		padding: 0 1.4vw;
		line-height: 1.15;
	}
	li + li {
		border-top: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
	}
	.text {
		overflow: hidden;
		font-size: max(1rem, 1.25vw);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	b {
		padding: 0.15rem 0.5rem;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		background: var(--ink);
		color: var(--paper);
		font-size: 0.875rem;
	}
	.wrong b {
		border-color: var(--orange);
		background: var(--orange);
		color: var(--ink);
	}
	.other {
		background: var(--lilac);
	}
	.other b {
		background: none;
		color: var(--ink);
	}
	.sure {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	/* The line, with room round it for a finger. */
	.line {
		position: absolute;
		inset-inline: 0;
		height: 2.75rem;
		translate: 0 -50%;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: ns-resize;
		touch-action: none;
		outline: 0;
	}
	.line::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		height: 6px;
		background: var(--orange);
		border-block: 1px solid var(--ink);
	}
	/* At the very top it hangs from the line, inside the sheet. */
	.line span {
		position: relative;
		translate: 0 calc(var(--in) * 50%);
		min-width: 4.5rem;
		padding: 0.25rem 0.7rem;
		border: var(--rule) solid var(--ink);
		border-radius: 3px;
		background: var(--orange);
		font-weight: 800;
		font-size: 1.125rem;
		line-height: 1.1;
		text-align: center;
		font-variant-numeric: tabular-nums;
		user-select: none;
	}
	.line:hover span,
	.dragging span {
		background: var(--ink);
		color: var(--orange);
	}
	.line:focus-visible span {
		outline: 3px solid var(--ink);
		outline-offset: 2px;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr 1fr;
		border-top: var(--rule) solid var(--ink);
	}
	dl div {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.1rem 1.4vw 0.3rem;
	}
	dl div + div {
		border-left: var(--rule) solid var(--ink);
	}
	.bad {
		background: var(--orange);
	}
	dt {
		font-weight: 700;
	}
	dd {
		font-weight: 800;
		font-size: max(2.5rem, 4.6vw);
		line-height: 0.95;
		letter-spacing: -0.04em;
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 900px) {
		li {
			grid-template-columns: minmax(0, 1fr) auto 2.25rem;
			gap: 0.6rem;
			padding-inline: var(--gutter);
		}
		.text {
			font-size: 0.875rem;
			white-space: normal;
			display: -webkit-box;
			-webkit-box-orient: vertical;
			-webkit-line-clamp: 2;
			line-clamp: 2;
		}
		b,
		.sure {
			font-size: 0.8125rem;
		}
		/* Over the figures it is set among, so no mail is read through it. */
		.line {
			justify-content: flex-end;
		}
		.line span {
			min-width: 3.5rem;
			padding-inline: 0.4rem;
			border-right: 0;
			border-radius: 3px 0 0 3px;
		}
		dl div {
			padding-inline: var(--gutter);
		}
	}
</style>
