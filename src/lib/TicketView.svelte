<script lang="ts">
	// What a phone opens after scanning the machine's QR code: the sample booking,
	// read back from the address alone. Fills the screen, under the studio the class is held in.
	import { googleCalendarUrl, outlookCalendarUrl, toIcs, type TimelineEvent } from '@nomideusz/svelte-calendar';
	import { t } from '#lib/i18n';
	import { scenes } from '#lib/trail/scenes';
	import type { Ticket } from './ticket';

	let { ticket, locale, onclose }: { ticket: Ticket; locale: string; onclose: () => void } = $props();

	const when = $derived(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(ticket.start));
	const money = $derived(new Intl.NumberFormat(locale, { style: 'currency', currency: 'PLN' }));
	const event = $derived<TimelineEvent>({ id: ticket.ref, title: ticket.title, start: new Date(ticket.start), end: new Date(ticket.start + ticket.minutes * 60_000) });

	function save() {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([toIcs([event], { name: ticket.title })], { type: 'text/calendar' }));
		a.download = `${ticket.ref}.ics`;
		a.click();
		URL.revokeObjectURL(a.href);
	}
</script>

<div class="ticket" role="dialog" aria-modal="true" aria-labelledby="ticket-name">
	<div class="place" style:background-image="url({scenes.studio.art})"></div>
	<h2 id="ticket-name">{ticket.title}</h2>
	<p class="when">{when}</p>
	<dl>
		<div><dt>{t('ticket.guests')}</dt><dd>{ticket.people}</dd></div>
		<div><dt>{t('ticket.total')}</dt><dd>{money.format(ticket.total / 100)}</dd></div>
		<div><dt>{t('ticket.ref')}</dt><dd>{ticket.ref}</dd></div>
		{#if ticket.refunded}<div class="void"><dt>{t('ticket.cancelled')}</dt><dd>{money.format(ticket.refunded / 100)}</dd></div>{/if}
	</dl>
	<p class="add">
		<a href={googleCalendarUrl(event)} target="_blank" rel="noopener">Google Calendar</a>
		<a href={outlookCalendarUrl(event)} target="_blank" rel="noopener">Outlook</a>
		<button type="button" onclick={save}>{t('ticket.ics')}</button>
	</p>
	<p class="how">{t('ticket.sample')}. {t('ticket.how')}</p>
	<button type="button" class="act close" onclick={onclose}>{t('ticket.close')}</button>
</div>

<style>
	.ticket {
		position: fixed;
		inset: 0;
		z-index: 5;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0 var(--edge) 1.5rem;
		overflow: auto;
		background: var(--cream);
		color: var(--forest);
	}
	/* The studio on the trail, where the class is held. */
	.place {
		flex: 1 0 9rem;
		max-height: 24rem;
		margin-inline: calc(-1 * var(--edge));
		background-position: 88% 62%;
		background-size: max(118%, 40rem) auto;
	}
	h2 {
		font-family: var(--display);
		font-style: italic;
		font-weight: 900;
		letter-spacing: -0.022em;
		color: var(--rust);
		font-size: clamp(3rem, 15vw, 6rem);
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.when {
		font-weight: 700;
		font-size: clamp(1.25rem, 2vw, 1.75rem);
		line-height: 1.2;
	}
	dl {
		font-variant-numeric: tabular-nums;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem 0;
		border-top: 1px solid var(--line);
	}
	dd {
		font-weight: 700;
	}
	.void {
		margin-inline: -0.75rem;
		padding-inline: 0.75rem;
		border-radius: var(--nook);
		background: var(--dawn);
	}
	.add {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		align-items: center;
	}
	.add a,
	.add button {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: 700;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		cursor: pointer;
	}
	.how {
		max-width: 52ch;
		color: var(--quiet);
	}
	.close {
		align-self: flex-start;
	}
</style>
