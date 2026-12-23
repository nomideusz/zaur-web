<script lang="ts">
	// Google Search for one site, live from the server (search.mjs, /api/traffic): clicks,
	// impressions and average position for each of the last ninety days. Asked for when the
	// charts first come into view, and gone without a trace where the figures can't be had.
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import Daily, { linked } from '#lib/Daily.svelte';
	import { i18n, t } from '#lib/i18n';

	let { id }: { id: string } = $props();

	type Sum = { clicks: number; impressions: number; position: number | null };
	type Search = { through: string; days: [string, number, number, number | null][]; now: Sum; before: Sum };
	type Row = { label: string; days: string[]; values: (number | null)[]; now: number | null; change: string; fmt: (v: number) => string; line?: boolean };

	const intl = intlLocale(i18n.locale);
	const tenths = new Intl.NumberFormat(intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	const compact = new Intl.NumberFormat(intl, { notation: 'compact' });
	const pct = new Intl.NumberFormat(intl, { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 0 });
	const num = (n: number) => n.toLocaleString(intl);
	const rank = (p: number | null) => (p === null ? '—' : tenths.format(p));
	const day = (d: string) => new Date(d).toLocaleDateString(intl, { day: 'numeric', month: 'short', timeZone: 'UTC' });
	// The last 28 days against the 28 before, down as plainly as up.
	const change = (now: number, before: number) => (before ? pct.format(now / before - 1) : now ? t('daily.new') : '—');

	let search = $state<Search>();
	let down = $state(false);
	const rows = $derived.by((): Row[] => {
		if (!search) return [];
		const days = search.days.map(([d]) => d);
		const { now, before } = search;
		return [
			{ label: t('daily.clicks'), days, values: search.days.map((d) => d[1]), now: now.clicks, change: change(now.clicks, before.clicks), fmt: num },
			{ label: t('daily.impressions'), days, values: search.days.map((d) => d[2]), now: now.impressions, change: change(now.impressions, before.impressions), fmt: compact.format },
			{ label: t('daily.position'), days, values: search.days.map((d) => d[3]), now: now.position, change: before.position === null ? '' : t('daily.was', { position: rank(before.position) }), fmt: rank, line: true }
		];
	});

	const ask = (node: HTMLElement) => {
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) return;
			io.disconnect();
			fetch('/api/traffic')
				.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
				.then((body) => {
					search = body.search?.[id];
					down = !search;
				})
				.catch(() => (down = true));
		});
		io.observe(node);
		return () => io.disconnect();
	};
</script>

{#if !down}
	<div {@attach ask}>
		<h4>{t('daily.caption')}</h4>
		{#if search}
			<dl>
				{#each rows as r (r.label)}
					{@const i = linked.day ? r.days.indexOf(linked.day) : -1}
					{@const v = linked.day ? (i < 0 ? null : r.values[i]) : r.now}
					<div>
						<dt>{r.label}</dt>
						<dd><Daily days={r.days} values={r.values} line={r.line} /></dd>
						<dd class="v">{v === null ? '—' : r.fmt(v)}</dd>
						<dd>{linked.day ? day(linked.day) : r.change}</dd>
					</div>
				{/each}
			</dl>
			<p>{t('daily.note', { source: 'Google Search Console', date: day(search.through) })}</p>
		{:else}
			<p class="reading">{t('search.reading')}</p>
		{/if}
	</div>
{/if}

<style>
	h4 {
		margin-block: 1.25rem 0.4rem;
		font-weight: 700;
		font-size: 0.875rem;
	}
	/* Capped: on a wide screen ninety bars would stretch past reading. */
	dl {
		max-width: 40rem;
		margin-top: 0.75rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	dl div {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr) 4rem 5.5rem;
		gap: 0.75rem;
		align-items: end;
		padding: 0.3rem 0;
	}
	dt {
		color: var(--quiet);
	}
	.v {
		text-align: right;
		font-weight: 700;
	}
	p {
		margin-top: 0.4rem;
		font-size: 0.8125rem;
		color: var(--quiet);
	}
	/* The charts' height while they load, so nothing below them moves. */
	.reading {
		min-height: 7.25rem;
	}
	/* On a phone the label takes a line of its own over the chart. */
	@media (max-width: 600px) {
		dl div {
			grid-template-columns: minmax(0, 1fr) 3.5rem 5rem;
			gap: 0.1rem 0.6rem;
		}
		dt {
			grid-column: 1 / -1;
		}
		.reading {
			min-height: 12rem;
		}
	}
</style>
