<script lang="ts">
	// svelte-calendar's own widget, the <day-calendar> element, on a sample
	// timetable. Its auto theme probes this page for colours and font, and it
	// takes its phone layout in a column under 768px. It ships its own Svelte,
	// so it loads only when the case comes within half a screen of view.
	// Import reads any calendar app's .ics export into it, Subscribe a feed's
	// address (fetched by static-server.mjs, as Google, Outlook and iCloud send
	// no CORS headers; so not under `vite dev`). A clicked event is booked by the
	// machine around it, whatever calendar it came from; a drag is kept, and
	// Download writes what it shows as an .ics.
	import { parseIcs, toIcs, type TimelineEvent } from '@nomideusz/svelte-calendar';
	import { calendarWords } from '#lib/calendar-words';
	import { t } from '#lib/i18n';
	import Toggle from '#lib/site/Toggle.svelte';

	let {
		locale,
		bookedId = '',
		bookedAt = 0,
		onpick,
		onmove
	}: {
		locale: string;
		/** The event in the booking, filled in the heart's colour: by id once one is picked, by its start until then. */
		bookedId?: string;
		bookedAt?: number;
		onpick?: (ev: TimelineEvent) => void;
		onmove?: (ev: TimelineEvent) => void;
	} = $props();
	const words = $derived(calendarWords[new Intl.Locale(locale).language]);
	const isBooked = (x: TimelineEvent) => (bookedId ? x.id === bookedId : +new Date(x.start) === bookedAt);
	let box: HTMLElement;
	let shown = $state<TimelineEvent[]>([]);
	let name = $state('');
	let note = $state('');
	let feed = $state('');
	let busy = $state(false);
	let height = $state(540);
	let boxWidth = $state(0);
	// Above a phone it stays a real planner, however narrow its column (the widget
	// would swap to its list under 768px), and its height is what the column leaves.
	let desktop = $state(false);
	const HOUR = 64; // the planner's fixed hour, in px
	const CHROME = 150; // its toolbar and day heads
	// Five days from today (the widget rolls any week but a full one): the class names
	// fit whole in a narrow column, and the booked class, under five days off, stands in them.
	// The sample's evening classes all stand in view, with no scrolling to find the
	// booked one: as many hours back from 21:00 as fit. An import shows the whole day.
	const hours = $derived(desktop && !name ? `${21 - Math.min(14, Math.max(4, Math.floor((height - CHROME) / HOUR)))}-21` : '0-24');
	let events = $derived(shown.length ? JSON.stringify(shown.map((x) => (isBooked(x) ? { ...x, color: 'var(--ember)' } : x))) : '');

	// A yoga studio's week (the names read the same in every language), repeated
	// over the weeks around this one so ‹ › never lands on an empty grid.
	const week: [day: number, h: number, m: number, minutes: number, title: string][] = [
		[0, 7, 0, 60, 'Hatha'],
		[0, 18, 0, 75, 'Vinyasa'],
		[1, 8, 0, 60, 'Pilates'],
		[1, 19, 0, 60, 'Yin'],
		[2, 7, 0, 60, 'Hatha'],
		[2, 17, 30, 90, 'Ashtanga'],
		[3, 12, 0, 60, 'Pilates'],
		[3, 18, 0, 75, 'Vinyasa'],
		[4, 7, 0, 60, 'Hatha'],
		[4, 18, 30, 60, 'Yin'],
		[5, 10, 0, 120, 'Mysore'],
		[6, 10, 0, 90, 'Yoga Nidra']
	];
	const sample = (): TimelineEvent[] => {
		const monday = new Date();
		monday.setHours(0, 0, 0, 0);
		monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
		return [-2, -1, 0, 1, 2, 3].flatMap((w) =>
			week.map(([day, h, m, minutes, title], i) => {
				// Calendar days, not 24h steps, so a DST change keeps the hours.
				const start = new Date(monday);
				start.setDate(start.getDate() + w * 7 + day);
				start.setHours(h, m);
				return { id: `${w}-${i}`, title, start, end: new Date(+start + minutes * 60_000) };
			})
		);
	};

	// The widget takes a fixed list, so recurrences are expanded a year either side.
	function show(text: string, fallback: string) {
		const cal = parseIcs(text);
		const year = 365 * 864e5;
		const found = cal.events({ start: new Date(Date.now() - year), end: new Date(Date.now() + year) });
		if (!found.length) {
			note = t('packages.calendar.empty');
			return;
		}
		shown = found;
		name = cal.name || fallback;
		note = t('packages.calendar.imported', { name });
	}

	async function load(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (file) show(await file.text(), file.name.replace(/\.[^.]+$/, ''));
	}

	async function subscribe(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		try {
			const res = await fetch(`/api/ics?url=${encodeURIComponent(feed)}`);
			if (!res.ok) throw new Error(String(res.status));
			show(await res.text(), new URL(feed.replace(/^webcals?:/i, 'https:')).hostname);
		} catch {
			note = t('packages.calendar.failed');
		} finally {
			busy = false;
		}
	}

	// The widget hands back its own copy of the event; ours keeps description and URL.
	const ours = (ev: TimelineEvent) => shown.find((x) => x.id === ev.id) ?? ev;
	const pick = (e: CustomEvent<{ event: TimelineEvent }>) => onpick?.(ours(e.detail.event));
	function move(e: CustomEvent<{ event: TimelineEvent; start: Date; end: Date }>) {
		const { event, start, end } = e.detail;
		shown = shown.map((x) => (x.id === event.id ? { ...x, start, end } : x));
		onmove?.({ ...ours(event), start, end });
	}

	function save() {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([toIcs(shown, { name: name || 'Yoga' })], { type: 'text/calendar' }));
		a.download = `${name || 'yoga'}.ics`;
		a.click();
		URL.revokeObjectURL(a.href);
	}

	// The widget keeps the page's styles out, and has no setting for its controls: they get
	// this site's pills and hairlines through a sheet of their own.
	function dress(calendar: HTMLElement) {
		const sheet = new CSSStyleSheet();
		sheet.replaceSync(`
			.cal-hd-today, .cal-hd-btn { border: 1px solid ${getComputedStyle(calendar).getPropertyValue('--edge-line')} !important; border-radius: 99px !important; }
		`);
		customElements.whenDefined('day-calendar').then(() => calendar.shadowRoot?.adoptedStyleSheets.push(sheet));
	}

	$effect(() => {
		const near = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				near.disconnect();
				shown = sample();
				import('@nomideusz/svelte-calendar/widget');
			},
			{ rootMargin: '50% 0px' }
		);
		near.observe(box);
		const wide = matchMedia('(min-width: 901px)');
		const fit = () => {
			desktop = wide.matches;
			boxWidth = box.clientWidth;
			height = desktop ? box.clientHeight : 440;
		};
		const sized = new ResizeObserver(fit);
		sized.observe(box);
		wide.addEventListener('change', fit);
		return () => {
			near.disconnect();
			sized.disconnect();
			wide.removeEventListener('change', fit);
		};
	});
</script>

<div class="cal" bind:this={box}>
	{#if events}<day-calendar {@attach dress} {events} {locale} labels={words && JSON.stringify(words)} view="week-planner" {height} {hours} mobile={desktop ? 'false' : 'auto'} pills={!desktop || boxWidth >= 900 ? 'true' : 'false'} days={desktop && !name ? '5' : '7'} readonly="false" mincolumnwidth={desktop ? '60' : '100'} oneventclick={pick} oneventmove={move}></day-calendar>{/if}
</div>
<!-- The class to click is the point; a calendar of your own waits behind this. -->
<details class="ics how" open={!!note}>
	<summary>
		{t('packages.calendar.import')}
		<Toggle />
	</summary>
	<div>
		<label class="act quiet">{t('packages.calendar.import')}<input type="file" accept=".ics,.ical,.ifb,text/calendar" onchange={load} /></label>
		<form onsubmit={subscribe}>
			<input class="field" type="url" bind:value={feed} required pattern="(https|webcals?)://.+" placeholder="webcal://…" aria-label={t('packages.calendar.feed')} autocomplete="off" spellcheck="false" />
			<button type="submit" class="act quiet" disabled={busy}>{t('packages.calendar.subscribe')}</button>
		</form>
		<button type="button" class="act quiet" disabled={!events} onclick={save}>{t('packages.calendar.export')}</button>
		<span aria-live="polite">{note}</span>
	</div>
</details>

<style>
	/* Takes what the column leaves, and holds it before the widget loads: the widget
	   stands out of the flow, so its height never feeds back into the box. */
	.cal {
		position: relative;
		flex: 1;
		min-height: 15rem;
	}
	.cal :global(day-calendar) {
		display: block;
		position: absolute;
		inset: 0;
	}
	@media (max-width: 900px) {
		.cal {
			flex: none;
			min-height: 440px;
		}
		.cal :global(day-calendar) {
			position: static;
		}
	}
	.ics {
		padding: 0.35rem 1.25rem;
		border-top: 1px solid var(--line);
		font-size: 0.875rem;
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 2rem;
		font-weight: 700;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary:hover {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	.ics > div {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		padding-block: 0.5rem 0.6rem;
	}
	form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		max-width: 100%;
	}
	.ics .act,
	.ics .field {
		min-height: 2.125rem;
		height: 2.125rem;
		font-size: 0.875rem;
	}
	.field {
		width: 14rem;
		max-width: 100%;
	}
	label.act {
		position: relative;
	}
	label.act:focus-within {
		outline: 2px solid var(--forest);
		outline-offset: 3px;
	}
	label input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	@media (max-width: 900px) {
		.ics {
			padding-inline: 1rem;
		}
	}
	@media (pointer: coarse) {
		summary,
		.ics .act,
		.ics .field {
			min-height: 2.75rem;
		}
	}
</style>
