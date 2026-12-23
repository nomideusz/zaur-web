<script lang="ts">
	// Five packages as one running product. It books once when it comes into view
	// (lib/booking), so nobody meets it empty; after that every control reruns the
	// real calls, and the tape shows them. The signal is the head of a cell turning
	// the colour of dawn as the booking passes through it: light, never a drawn line.
	import { onMount, type Snippet } from 'svelte';
	import CalendarDemo from '#lib/CalendarDemo.svelte';
	import ScratchQr from '#lib/ScratchQr.svelte';
	import Tape from '#lib/Tape.svelte';
	import Install from '#lib/Install.svelte';
	import PhoneFold from '#lib/PhoneFold.svelte';
	import PkgLinks from '#lib/PkgLinks.svelte';
	import UsedIn, { type UsedList } from '#lib/UsedIn.svelte';
	import { opened } from '#lib/opened.svelte';
	import { t } from '#lib/i18n';
	import { booking, canRefund, discountFrom, email, ledger, moveClass, payAgain, pick, policies, quote, rate, rebook, requote, run, sendRefund, start, ticketUrl, type Pkg } from '#lib/booking.svelte';

	let {
		locale,
		language,
		site,
		version,
		npmOf,
		linksOf,
		usedIn
	}: {
		/** The Intl locale, for dates and money. */
		locale: string;
		/** The page's language, which svelte-notify's templates take. */
		language: string;
		site: string;
		version: (id: string) => string;
		npmOf: (id: string) => string | undefined;
		linksOf: (id: string) => { docs?: string; source?: string };
		usedIn: (id: string) => UsedList | null;
	} = $props();

	let root: HTMLElement;
	let awake = $state(false);
	const pln = $derived(new Intl.NumberFormat(locale, { style: 'currency', currency: 'PLN' }));
	const when = $derived(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
	const q = $derived(quote());
	const url = $derived(ticketUrl(site));
	const mail = $derived(awake ? email(language, url) : null);

	onMount(() => {
		const seen = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				seen.disconnect();
				awake = true;
				start();
			},
			// A share of something this tall may never fit a phone screen: any part well inside the view counts.
			{ rootMargin: '-25% 0px' }
		);
		seen.observe(root);
		return () => seen.disconnect();
	});
</script>

<!-- With a gist, the cell folds on a phone to its head and that one line. -->
{#snippet cell(id: Pkg, cls: string, body: Snippet, gist?: Snippet)}
	{const used = $derived(usedIn(id))}
	<section class={['cell', cls, { shut: gist && !opened[id] }]} id="pkg-{id}">
		<header class={['head', { hot: booking.hot === id }]}>
			<h3><a href={npmOf(id)}>{id}</a></h3>
			<PkgLinks {...linksOf(id)} />
			<span>{version(id)}</span>
			{#if gist}<PhoneFold {id} name={id} />{/if}
		</header>
		{#if gist}<p class="gist">{@render gist()}</p>{/if}
		<div class="inside">
			{@render body()}
			<div class="foot">
				<Install cmd="npm i @nomideusz/{id}" />
				{#if used}<p class="used"><UsedIn list={used} /></p>{/if}
			</div>
		</div>
	</section>
{/snippet}

<section class="part" id="machine" aria-labelledby="machine-h" bind:this={root}>
	<header>
		<h2 id="machine-h">{t('machine.title')}</h2>
		<p class="lede">{t('machine.lede')}</p>
		<p class="sample">{t('machine.sample')} <button type="button" onclick={() => run()}>{t('machine.again')}</button></p>
	</header>

	<div class="grid window">
		{#snippet calendar()}
			<CalendarDemo locale={locale} bookedId={booking.eventId} bookedAt={booking.start} onpick={(e) => pick(String(e.id), e.title, new Date(e.start), new Date(e.end))} onmove={(e) => moveClass(String(e.id), new Date(e.start), new Date(e.end))} />
			<p class="hint">{t('machine.calendar.hint')}</p>
		{/snippet}
		{@render cell('svelte-calendar', 'cal', calendar)}

		<div class="col settle">
		{#snippet scheduler()}
			<div class="pad">
				<p class="class">
					<b>{booking.title}</b>
					<!-- The date is the browser's, so its line stands empty until then. -->
					<span>{awake ? when.format(booking.start) : ' '}</span>
					<span>{t('machine.price.per', { minutes: booking.minutes, price: pln.format(rate()) })}</span>
				</p>
				<div class="seg" role="group" aria-label={t('machine.price.guests')}>
					<span aria-hidden="true">{t('machine.price.guests')}</span>
					{#each [1, 2, 3, 4, 5, 6] as n (n)}<button type="button" aria-pressed={booking.people === n} onclick={() => rebook(n)}>{n}</button>{/each}
				</div>
				<ul class="sum">
					<li><span>{booking.people} × {pln.format(rate())}</span><span>{pln.format(q.price.basePrice)}</span></li>
					{#if q.price.groupDiscount}<li><span>{t('machine.price.discount', { n: discountFrom })}</span><span>−{pln.format(q.price.groupDiscount)}</span></li>{/if}
					<li><span>{t('machine.price.fee')}</span><span>{pln.format(q.price.processingFee)}</span></li>
					<li class="total"><span>{t('machine.price.total')}</span><span>{pln.format(q.price.totalAmount)}</span></li>
				</ul>
				<div class="seg" role="group" aria-label={t('machine.refund.policy')}>
					<span aria-hidden="true">{t('machine.refund.policy')}</span>
					{#each policies as x (x)}<button type="button" aria-pressed={booking.policy === x} onclick={() => { booking.policy = x; requote(); }}>{t(`machine.refund.${x}`)}</button>{/each}
				</div>
				<div class="refund">
					<label class="range">
						<span>{t('machine.refund.cancel', { h: booking.hours })}</span>
						<input type="range" min="0" max="192" bind:value={booking.hours} oninput={requote} />
					</label>
					<p class="result" aria-live="polite">{t('machine.refund.back', { pct: q.refund.refundPercentage, amount: pln.format(q.refund.refundAmount) })}</p>
				</div>
			</div>
		{/snippet}
		{#snippet schedulerGist()}{t('machine.price.total')} {pln.format(q.price.totalAmount)}{/snippet}
		{@render cell('svelte-scheduler', 'price', scheduler, schedulerGist)}

		{#snippet payments()}
			<div class="pad">
				<ul class="ledger">
					{#each ledger.rows as r (r.key)}
						<li><code>{r.key}</code><span>{r.kind}</span><span>{pln.format(r.amount / 100)}</span></li>
					{:else}
						<li class="none">{t('machine.pay.empty')}</li>
					{/each}
				</ul>
				<p class="status">derivePaymentStatus → <b>{q.status}</b></p>
				<p class="row">
					<button type="button" class="act" onclick={payAgain}>{t(booking.paid ? 'machine.pay.again' : 'machine.pay.pay')} {pln.format(q.price.totalAmount)}</button>
					<button type="button" class="act" disabled={!canRefund(q)} onclick={sendRefund}>{t('machine.pay.refund')} {pln.format(q.refund.refundAmount)}</button>
				</p>
				<p class={['result', { stopped: booking.stopped }]} aria-live="polite">{t(booking.stopped ? 'machine.pay.stopped' : 'machine.pay.hint')}</p>
			</div>
		{/snippet}
		{#snippet paymentsGist()}derivePaymentStatus → {q.status}{/snippet}
		{@render cell('svelte-payments', 'pay', payments, paymentsGist)}
		</div>

		<div class="col deliver">
		{#snippet notify()}
			<div class="pad">
				<div class="seg" role="group" aria-label={t('machine.mail.label')}>
					{#each ['confirmation', 'cancellation'] as const as m (m)}<button type="button" aria-pressed={booking.mail === m} onclick={() => (booking.mail = m)}>{t(`machine.mail.${m}`)}</button>{/each}
				</div>
				<!-- no scripts and no same origin: the email is markup and nothing else -->
				<div class="mail">{#if mail}<iframe title={mail.subject} srcdoc={mail.html} sandbox=""></iframe>{/if}</div>
			</div>
		{/snippet}
		{#snippet notifyGist()}{mail?.subject ?? '\u00a0'}{/snippet}
		{@render cell('svelte-notify', 'notify', notify, notifyGist)}

		{#snippet qr()}
			<!-- Browser only, like the email: a prerendered ticket would carry the build's date. -->
			<div class="pad">
				{#if awake}<ScratchQr text={url} />{/if}
			</div>
		{/snippet}
		{@render cell('svelte-qr', 'ticket', qr)}
		</div>

		<div class="trace">
			<Tape lines={booking.tape} label={t('machine.tape')} empty={t('machine.tapeEmpty')} />
		</div>
	</div>
</section>

<style>
	.sample {
		margin-top: 0.75rem;
		color: var(--quiet);
	}
	.sample button {
		padding: 0;
		border: 0;
		background: none;
		color: var(--forest);
		font: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		cursor: pointer;
	}
	.sample button:hover {
		text-decoration-thickness: 2px;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.15fr) minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr) auto;
		margin-top: 2rem;
	}
	.cell {
		display: flex;
		flex-direction: column;
		min-width: 0;
		scroll-margin-top: calc(var(--bar) + 1rem);
	}
	/* A phone's alone: above 900px every cell stands open. */
	.gist {
		display: none;
	}
	.inside {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.cell:target .head:not(.hot) {
		background: var(--mist);
	}
	/* The cells read as the booking runs: left to right, each column downwards. */
	.col {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.cal {
		grid-column: 1;
		grid-row: 1;
	}
	.settle,
	.deliver {
		grid-row: 1 / span 2;
		border-left: 1px solid var(--line);
	}
	.settle {
		grid-column: 2;
	}
	.deliver {
		grid-column: 3;
	}
	.pay,
	.notify {
		flex: 1;
	}
	.pay,
	.ticket {
		border-top: 1px solid var(--line);
	}
	.trace {
		grid-column: 1;
		grid-row: 2;
		position: relative;
		background: var(--forest);
	}
	/* The tape scrolls inside the row the email and the ticket set, never growing it. */
	.trace :global(.tape) {
		position: absolute;
		inset: 0;
		min-height: 0;
	}
	.head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 1.25rem 0.4rem;
		font-variant-numeric: tabular-nums;
		transition: background-color 0.5s;
	}
	/* The signal runs through the packages: each lights at once, and fades. */
	.head.hot {
		background: var(--dawn);
		transition: none;
	}
	.head > span {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	h3 {
		font-size: 1.1875rem;
	}
	h3 a {
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.hint {
		padding: 0.6rem 1.25rem;
		border-top: 1px solid var(--line);
		color: var(--quiet);
		font-size: 0.875rem;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1rem;
		margin-top: auto;
		padding: 0.5rem 1.25rem 1rem;
	}
	.used {
		color: var(--quiet);
		font-size: 0.8125rem;
		line-height: 1.35;
	}
	.pad {
		display: grid;
		gap: 0.75rem;
		align-content: start;
		justify-items: start;
		padding: 0.6rem 1.25rem 0.85rem;
		font-size: 0.9375rem;
	}
	.class {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 0.75rem;
	}
	.class b {
		font-size: clamp(1.5rem, 1.9vw, 2rem);
		line-height: 1.1;
		letter-spacing: -0.025em;
	}
	.sum,
	.ledger {
		width: 100%;
		font-variant-numeric: tabular-nums;
		font-size: 0.875rem;
	}
	.sum li,
	.ledger li {
		display: grid;
		gap: 0 0.75rem;
		padding: 0.2rem 0;
	}
	.sum li + li,
	.ledger li + li {
		border-top: 1px solid var(--line);
	}
	.sum li {
		grid-template-columns: minmax(0, 1fr) auto;
	}
	.sum .total {
		border-top-color: var(--edge-line);
		font-weight: 700;
		font-size: 1.1875rem;
	}
	.ledger li {
		grid-template-columns: minmax(0, 1fr) 3.25rem 5.5rem;
	}
	.ledger li > :last-child {
		text-align: right;
	}
	.ledger code {
		overflow: hidden;
		font: inherit;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.ledger .none {
		display: block;
		color: var(--quiet);
	}
	.status {
		font-size: 0.875rem;
	}
	.result {
		font-weight: 700;
		font-size: 0.875rem;
	}
	.result.stopped {
		padding: 0.3rem 0.75rem;
		border-radius: var(--nook);
		background: var(--dawn);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.row .act {
		min-height: 2.25rem;
		font-size: 0.875rem;
	}
	.notify .pad {
		flex: 1;
		grid-template-rows: auto 1fr;
	}
	.refund {
		display: grid;
		gap: 0.7rem;
		width: 100%;
	}
	/* Holds the code's height before it renders, so nothing below it moves. */
	.ticket .pad {
		min-height: 34rem;
	}
	.mail {
		width: 100%;
		height: 100%;
		min-height: 24rem;
		overflow: clip;
		border: 1px solid var(--line);
		border-radius: var(--nook);
		background: var(--cream);
	}
	.mail iframe {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 24rem;
		border: 0;
	}
	/* Everything at once: the machine is one screen under the bar, so the signal is
	   seen the whole way. Only a long language or a short window makes it taller. */
	@media (min-width: 1181px) {
		.grid {
			min-height: clamp(38rem, 100svh - var(--bar) - 3rem, 54rem);
		}
		.trace {
			height: clamp(7rem, 16svh, 12rem);
		}
		.hint {
			font-size: 0.8125rem;
		}
		.pad {
			gap: 0.55rem;
			padding-block: 0.4rem 0.6rem;
		}
		.class span {
			font-size: 0.8125rem;
		}
		.sum li,
		.ledger li {
			padding: 0.12rem 0;
		}
		/* A rerun adds lines; the ledger scrolls instead of pushing the column. */
		.ledger {
			max-height: 3.4rem;
			overflow: auto;
		}
		.refund {
			grid-template-columns: minmax(0, 1fr) auto;
			gap: 0 0.75rem;
		}
		.refund .range {
			grid-area: 1 / 1 / 1 / -1;
		}
		.refund .result {
			grid-area: 1 / 2;
			pointer-events: none;
		}
		.row .act {
			min-height: 2rem;
		}
		.result {
			font-size: 0.8125rem;
			line-height: 1.3;
		}
		/* Holds the code's height before it renders. */
		.ticket .pad {
			min-height: 15rem;
		}
		/* The email as a whole page seen small, scrolling inside what the column leaves. */
		.mail {
			position: relative;
			min-height: 6rem;
			overflow: hidden;
		}
		.mail iframe {
			position: absolute;
			top: 0;
			left: 0;
			width: calc(100% / 0.72);
			height: calc(100% / 0.72);
			min-height: 0;
			transform: scale(0.72);
			transform-origin: 0 0;
		}
	}
	@media (max-width: 1180px) and (min-width: 901px) {
		.grid {
			grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		}
		.trace {
			min-height: 11rem;
		}
		.deliver {
			grid-column: 1 / -1;
			grid-row: 3;
			flex-direction: row;
			border-top: 1px solid var(--line);
			border-left: 0;
		}
		.notify {
			flex: 1.35;
			min-width: 0;
		}
		.ticket {
			flex: 1;
			min-width: 0;
			border-top: 0;
			border-left: 1px solid var(--line);
		}
	}
	@media (max-width: 900px) {
		.class span {
			flex-basis: 100%;
		}
		.grid {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: none;
			margin-inline: calc(var(--edge) * -0.4);
		}
		.col {
			display: contents;
		}
		.cell,
		.trace {
			grid-column: 1;
			grid-row: auto;
		}
		.price,
		.notify {
			border-top: 1px solid var(--line);
		}
		.head,
		.pad,
		.foot,
		.hint {
			padding-inline: 1rem;
		}
		.head {
			align-items: center;
		}
		.shut .inside {
			display: none;
		}
		.shut .gist {
			display: block;
			overflow: hidden;
			padding: 0 1rem 0.8rem;
			font-size: 0.875rem;
			font-variant-numeric: tabular-nums;
			white-space: nowrap;
			text-overflow: ellipsis;
		}
		.trace {
			min-height: 11rem;
		}
	}
	@media (pointer: coarse) {
		.row .act,
		.sample button {
			min-height: 2.75rem;
		}
		/* A finger's height, without pushing the lines of the sentence apart. */
		.sample button {
			margin-block: -0.7rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.head {
			transition: none;
		}
	}
</style>
