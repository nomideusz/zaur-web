<script lang="ts">
	// FixTar: the shop's search on a misspelt tool (the site's own matching, lib/find), then
	// its payment rule. Only the confirmation that marks the order paid sends it on, so
	// every one after that counts and does nothing. The tools a search leaves out stay
	// under the found ones, faint, so the shelf is never bare.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { indexed, search, tokensOf } from '#lib/find';
	import { i18n, list, t } from '#lib/i18n';
	import { again, solve } from './solved.svelte';
	import { whenSeen } from './view';

	const id = 'fixtar';
	const intl = intlLocale(i18n.locale);
	const zloty = new Intl.NumberFormat(intl, { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 });
	const num = new Intl.NumberFormat(intl);
	const prices = [489, 379, 259, 429, 319, 539, 349, 149, 279, 599];
	const tools = indexed(list(`play.${id}.tools`).map((name, i) => ({ kind: 'product', name, text: '', href: String(i) })));

	let q = $state('');
	let confirmed = $state(0);
	const asked = $derived(tokensOf(q).length > 0);
	const found = $derived((asked ? search(tools, q) : tools).slice(0, 4));
	const rest = $derived(found.length ? tools.filter((f) => !found.some((g) => g.href === f.href)).slice(0, 4 - found.length) : []);
	const typo = $derived(asked && !!found.length && tokensOf(q).some((word) => !found[0].folded.includes(word)));

	function confirm() {
		stopDemo();
		confirmed++;
		if (confirmed > 4 && typo) solve(id, t(`play.${id}.won`, { n: num.format(confirmed) }));
	}
	function retype() {
		stopDemo();
		confirmed = 0;
		again(id);
	}

	let stopDemo = () => {};
	const demo = whenSeen((still) => {
		const typed = t(`play.${id}.typo`);
		if (still) {
			q = typed;
			return;
		}
		let n = 0;
		const timer = setInterval(() => {
			q = typed.slice(0, ++n);
			if (n >= typed.length) clearInterval(timer);
		}, 95);
		stopDemo = () => clearInterval(timer);
		return stopDemo;
	});
</script>

<div class="shop" {@attach demo}>
	<label>
		<span>{t(`play.${id}.search`)}</span>
		<input type="search" bind:value={q} oninput={retype} autocomplete="off" autocapitalize="off" spellcheck="false" />
	</label>
	<ul>
		{#each found as f, i (f.href)}
			<li class:first={i === 0 && asked}>
				<b>{f.name}</b>
				<span>{zloty.format(prices[+f.href])}</span>
			</li>
		{:else}
			<li class="none">{t(`play.${id}.none`)}</li>
		{/each}
		{#each rest as f (f.href)}
			<li class="rest" aria-hidden="true">
				<b>{f.name}</b>
				<span>{zloty.format(prices[+f.href])}</span>
			</li>
		{/each}
	</ul>
	<button type="button" class="pay" onclick={confirm} disabled={!found.length}>
		{!found.length ? t(`play.${id}.nopay`) : confirmed ? t(`play.${id}.again`) : t(`play.${id}.pay`, { price: zloty.format(prices[+found[0].href]) })}
	</button>
	<dl>
		<div>
			<dt>{t(`play.${id}.got`)}</dt>
			<dd>{num.format(confirmed)}</dd>
		</div>
		<div class="sent" class:one={confirmed}>
			<dt>{t(`play.${id}.sent`)}</dt>
			<dd>{confirmed ? 1 : 0}</dd>
		</div>
	</dl>
	<span class="sr" role="status">{typo && found[0] ? found[0].name : ''}</span>
</div>

<style>
	.shop {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto minmax(0, 1.5fr);
	}
	label {
		display: grid;
		padding: 0.7rem 1.4vw 0.5rem;
		border-bottom: var(--rule) solid var(--ink);
		background: var(--paper);
	}
	label span {
		font-weight: 700;
		font-size: 0.875rem;
	}
	input {
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink);
		font-weight: 800;
		font-size: max(1.75rem, 3.6vw);
		line-height: 1.15;
		letter-spacing: -0.035em;
		outline: 0;
		appearance: none;
	}
	input::-webkit-search-cancel-button {
		display: none;
	}
	label:focus-within {
		box-shadow: inset 0 -4px var(--ink);
	}
	ul {
		display: grid;
		grid-template-rows: repeat(4, minmax(2.25rem, 1fr));
		background: var(--paper);
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0 1.4vw;
		border-bottom: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
		font-variant-numeric: tabular-nums;
	}
	li b {
		font-weight: 700;
		font-size: max(1.0625rem, 1.4vw);
		letter-spacing: -0.02em;
	}
	/* The tool the misspelling meant. */
	.first {
		background: var(--ink);
		color: var(--paper);
	}
	.none {
		border: 0;
	}
	.rest {
		color: var(--quiet);
	}
	.rest b {
		font-weight: 500;
	}
	.pay {
		padding: 0.9vw 1.4vw;
		min-height: 3.5rem;
		border: 0;
		border-block: var(--rule) solid var(--ink);
		border-radius: 0;
		background: var(--lilac);
		color: var(--ink);
		font-weight: 800;
		font-size: max(1.25rem, 2vw);
		letter-spacing: -0.02em;
		text-align: left;
		cursor: pointer;
		touch-action: manipulation;
		user-select: none;
	}
	.pay:disabled {
		background: none;
		cursor: default;
	}
	.pay:not(:disabled):hover {
		background: var(--chip);
	}
	.pay:not(:disabled):active {
		background: var(--ink);
		color: var(--paper);
	}
	.pay:focus-visible {
		outline-offset: -7px;
	}
	dl {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
	}
	dl div {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 0.6rem 1.4vw 0;
		overflow: hidden;
	}
	dt {
		font-weight: 700;
	}
	dd {
		font-weight: 800;
		font-size: min(15vw, 30svh);
		line-height: 0.86;
		letter-spacing: -0.06em;
		font-variant-numeric: tabular-nums;
	}
	.sent {
		border-left: var(--rule) solid var(--ink);
	}
	.one {
		background: var(--ink);
		color: var(--orange);
	}
	.one dt {
		color: var(--paper);
	}
	@media (max-width: 900px) {
		.shop {
			grid-template-rows: auto auto auto auto;
		}
		label,
		li,
		dl div,
		.pay {
			padding-inline: var(--gutter);
		}
		dd {
			font-size: 27vw;
		}
	}
</style>
