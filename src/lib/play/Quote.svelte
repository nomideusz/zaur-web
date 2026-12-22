<script lang="ts">
	// Friendly Festivals: a festival's page and what a model says it read there. A few of the
	// facts are made up. Picking one runs the site's own check: the quote must be on the page,
	// and the value inside the quote.
	import { list, t } from '#lib/i18n';
	import { verify } from './rules';
	import { again, solve } from './solved.svelte';
	import { whenSeen } from './view';

	const id = 'festivals';
	const page = list(`play.${id}.page`);
	const whole = page.join(' ');
	const facts = Array.from({ length: 6 }, (_, i) => {
		const [name, value, quote] = ['name', 'value', 'quote'].map((part) => t(`play.${id}.facts.${i}.${part}`));
		return { name, value, quote, real: verify(whole, value, quote) };
	});
	const lies = facts.filter((f) => !f.real).length;

	let picked = $state<boolean[]>(facts.map(() => false));
	let shown = $state(-1);
	let tries = 0;
	const caught = $derived(facts.filter((f, i) => picked[i] && !f.real).length);

	function pick(i: number, hand = true) {
		if (hand && !picked[i]) tries++;
		picked[i] = true;
		shown = i;
		if (hand && caught === lies) solve(id, t(`play.${id}.won`, { n: tries }));
	}
	let table: HTMLElement;
	function restart() {
		picked = facts.map(() => false);
		shown = -1;
		tries = 0;
		again(id);
		table.querySelector('button')?.focus({ preventScroll: true });
	}
	/** A line of the page, cut round the quote being shown. */
	const cut = (line: string) => {
		const quote = shown >= 0 && facts[shown].real ? facts[shown].quote : '';
		const at = quote ? line.indexOf(quote) : -1;
		return at < 0 ? [line, '', ''] : [line.slice(0, at), quote, line.slice(at + quote.length)];
	};
	// The first fact is true, and shows what the check does.
	const demo = whenSeen((still) => {
		const timer = setTimeout(() => shown < 0 && pick(0, false), still ? 0 : 700);
		return () => clearTimeout(timer);
	});
</script>

<div class="quote" {@attach demo}>
	<div class="page">
		<p class="head"><b>{t(`play.${id}.their`)}</b></p>
		<div class="text">
			{#each page as line, i (i)}
				{@const [before, quote, after] = cut(line)}
				<p class:title={i === 0}>{before}{#if quote}<mark>{quote}</mark>{/if}{after}</p>
			{/each}
		</div>
	</div>
	<div class="facts">
		<p class="head">
			<b>{t(`play.${id}.says`)}</b>
			{#if caught === lies}<button type="button" class="tap" onclick={restart}>{t(`play.${id}.again`)}</button>{:else}<span>{t(`play.${id}.caught`, { n: caught, total: lies })}</span>{/if}
		</p>
		<ul bind:this={table}>
			{#each facts as f, i (i)}
				<li>
					<button type="button" class:kept={picked[i] && f.real} class:dropped={picked[i] && !f.real} class:shown={shown === i} aria-pressed={picked[i]} onclick={() => pick(i)}>
						<span class="name">{f.name}</span>
						<b>{f.value}</b>
						<span class="check">{picked[i] ? t(f.real ? `play.${id}.kept` : `play.${id}.dropped`) : ''}</span>
					</button>
				</li>
			{/each}
		</ul>
	</div>
</div>

<style>
	.quote {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
	}
	.page,
	.facts {
		display: flex;
		flex-direction: column;
	}
	.page {
		border-right: var(--rule) solid var(--ink);
		background: var(--paper);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.1rem;
		padding: 0.35rem 1vw;
		border-bottom: var(--rule) solid var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.text {
		display: grid;
		gap: 0.8em;
		align-content: center;
		flex: 1;
		padding: 1rem 1.4vw 1.25rem;
		font-size: max(1.0625rem, 1.45vw);
		line-height: 1.35;
	}
	.title {
		font-weight: 800;
		font-size: 1.7em;
		line-height: 1;
		letter-spacing: -0.035em;
	}
	mark {
		background: var(--orange);
		color: var(--ink);
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
	}
	ul {
		flex: 1;
		display: grid;
		grid-auto-rows: minmax(3rem, 1fr);
	}
	li {
		display: grid;
	}
	li + li {
		border-top: var(--rule) solid var(--ink);
	}
	li button {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr) auto;
		gap: 1rem;
		align-items: center;
		padding: 0.3rem 1vw;
		border: 0;
		background: none;
		color: inherit;
		line-height: 1.1;
		text-align: left;
		cursor: pointer;
	}
	li button:hover {
		background: var(--chip);
	}
	li b {
		font-weight: 800;
		font-size: max(1.125rem, 1.7vw);
		letter-spacing: -0.025em;
	}
	.check {
		font-size: 0.875rem;
		text-align: right;
	}
	.kept.shown {
		background: var(--orange);
	}
	.dropped,
	.dropped:hover {
		background: var(--ink);
		color: var(--paper);
	}
	.dropped b {
		text-decoration: line-through;
		text-decoration-thickness: 0.14em;
		text-decoration-color: var(--orange);
	}
	li button:focus-visible {
		outline-offset: -5px;
	}
	.dropped:focus-visible {
		outline-color: var(--orange);
	}
	@media (max-width: 900px) {
		.quote {
			grid-template-columns: minmax(0, 1fr);
		}
		.page {
			border-right: 0;
			border-bottom: var(--rule) solid var(--ink);
		}
		.head,
		.text,
		li button {
			padding-inline: var(--gutter);
		}
		/* As tall as the button that comes into it, so the page stays put when it does. */
		.head {
			min-height: 3.7rem;
		}
		.text {
			gap: 0.5em;
			padding-block: 0.8rem 0.9rem;
			font-size: 1rem;
			line-height: 1.3;
		}
		li button {
			grid-template-columns: 5.5rem minmax(0, 1fr) auto;
			gap: 0.6rem;
		}
		li b {
			font-size: 1rem;
		}
		.check {
			max-width: 6.5rem;
			font-size: 0.8125rem;
		}
	}
</style>
