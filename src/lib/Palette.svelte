<script lang="ts" module>
	// Opened from the bar, the / and Ctrl+K keys, and svelte-search's index row.
	export const palette = $state({ open: false });
</script>

<script lang="ts">
	// svelte-search running the page: everything listed here, matched in the browser
	// by lib/find on the package's own pure pieces, with every step left on show.
	import { to } from '#lib/catalog';
	import { fold, gramsOf, indexed, search as match, tokensOf, type Entry, type Result } from '#lib/find';
	import { t } from '#lib/i18n';

	let { entries: listed, locale }: { entries: Entry[]; locale: string } = $props();

	// The templates are almost three hundred rows, so they come when the search first opens.
	let templates = $state.raw<Entry[]>([]);
	let asked = false;
	const entries = $derived(indexed([...listed, ...templates]));
	const askTemplates = async () => {
		if (asked) return;
		asked = true;
		try {
			const rows: { name: string; desc: string; slug: string }[] = await (await fetch('/search.json')).json();
			templates = rows.map((r) => ({ kind: 'template', name: r.name, text: `${r.desc} ${r.slug}`, href: `${to('/templates')}#tpl-${r.slug}` }));
		} catch {
			asked = false;
		}
	};

	let dialog = $state<HTMLDialogElement>();
	let box = $state<HTMLInputElement>();
	let q = $state('');
	let at = $state(0);

	// A folded Polish name, a Polish word for an English one, two typos.
	const tries = ['szkoly', 'kalendarz', 'metabse', 'chromiun'];
	const found = $derived(match(entries, q));
	const shown = $derived(found.slice(0, 8));
	const grams = $derived([...new Set(gramsOf(q))]);
	const shared = $derived(new Set(found[0] ? gramsOf(found[0].folded) : []));
	const score = $derived(new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
	const why = (r: Result) =>
		r.matches.map((m) => (m.how === 'exact' ? t('palette.exact') : t(`palette.${m.how}`, { token: m.token, word: m.word! }))).join(' · ');

	$effect(() => {
		if (!dialog) return;
		if (palette.open && !dialog.open) {
			askTemplates();
			dialog.showModal();
			box?.select();
		} else if (!palette.open && dialog.open) dialog.close();
	});
	$effect(() => {
		void q;
		at = 0;
	});

	const editing = (el: EventTarget | null) => {
		const e = el as HTMLElement | null;
		return !!e?.closest?.('input, textarea, select, [contenteditable]');
	};
	function onkey(e: KeyboardEvent) {
		if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !editing(e.target))) {
			e.preventDefault();
			palette.open = true;
		}
	}
	function onnav(e: KeyboardEvent) {
		// A search field's Esc only clears its text; here it closes, as the footer says.
		if (e.key === 'Escape') {
			e.preventDefault();
			palette.open = false;
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (shown.length) at = (at + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length;
		} else if (e.key === 'Enter' && shown[at]) {
			e.preventDefault();
			go(shown[at].href);
		}
	}
	/** A real click on a real anchor: the page's own handler opens any fold the row sits in. */
	function go(href: string) {
		palette.open = false;
		const a = document.createElement('a');
		a.href = href;
		document.body.append(a);
		a.click();
		a.remove();
	}
</script>

<svelte:window onkeydown={onkey} />

<dialog bind:this={dialog} class="palette" aria-labelledby="palette-label" onclose={() => (palette.open = false)} onclick={(e) => e.target === dialog && (palette.open = false)}>
	<div class="inner">
		<label class="ask">
			<span id="palette-label">{t('palette.label')}</span>
			<input
				class="field"
				bind:this={box}
				bind:value={q}
				type="search"
				role="combobox"
				aria-expanded={shown.length > 0}
				aria-controls="palette-results"
				aria-activedescendant={shown[at] ? `palette-${at}` : undefined}
				autocomplete="off"
				spellcheck="false"
				onkeydown={onnav}
			/>
		</label>

		{#if tokensOf(q).length}
			<p class="how" aria-live="polite">normalize → <code>{fold(q)}</code> · {t('palette.meta', { count: found.length, total: entries.length })}</p>
			<p class="grams">
				<span>{t('palette.trigrams')}</span>
				{#each grams as g (g)}<code class={{ on: shared.has(g) }}>{g}</code>{/each}
			</p>
			{#if !found.length}<p class="none">{t('palette.none', { q: q.trim() })}</p>{/if}
		{:else}
			<div class="seg" role="group" aria-label={t('palette.try')}>
				<span aria-hidden="true">{t('palette.try')}</span>
				{#each tries as x (x)}<button type="button" onclick={() => { q = x; box?.focus(); }}>{x}</button>{/each}
			</div>
			<p class="how">{t('palette.hint')}</p>
		{/if}

		<ol id="palette-results" role="listbox" aria-label={t('palette.label')}>
			{#each shown as r, i (r.href)}
				<li id="palette-{i}" role="option" aria-selected={i === at} class={{ at: i === at }}>
					<span class="kind">{t(`palette.kind.${r.kind}`)}</span>
					<a href={r.href} tabindex="-1" onclick={(e) => { e.preventDefault(); go(r.href); }} onpointermove={() => (at = i)}>
						<b>{r.name}</b>
						<small>{why(r)}</small>
					</a>
					<span class="score">{score.format(r.score)}</span>
				</li>
			{/each}
		</ol>

		<p class="foot"><a href="{to('/packages')}#pkg-svelte-search" onclick={() => (palette.open = false)}>svelte-search</a><span>{t('palette.keys')}</span></p>
	</div>
</dialog>

<style>
	.palette {
		width: min(44rem, calc(100vw - 2rem));
		max-width: none;
		max-height: min(80vh, 44rem);
		margin: 10vh auto auto;
		padding: 0;
		border: 0;
		border-radius: var(--round);
		background: var(--cream);
		color: var(--forest);
		box-shadow: 0 24px 80px rgb(9 26 32 / 0.35);
	}
	.palette::backdrop {
		background: var(--scrim);
	}
	.inner {
		display: grid;
		gap: 0.9rem;
		padding: clamp(1.1rem, 3vw, 1.75rem);
	}
	.ask {
		display: grid;
		gap: 0.5rem;
		font-weight: 700;
		font-size: 1.375rem;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}
	.ask .field {
		width: 100%;
		height: 3.25rem;
		padding-inline: 1.1rem;
		font-weight: 500;
		font-size: 1.25rem;
	}
	.how {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	code {
		font: inherit;
	}
	.grams {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	.grams span {
		margin-right: 0.35rem;
		font-weight: 700;
	}
	.grams code {
		padding: 0 0.5rem;
		border-radius: 99px;
		background: var(--mist);
	}
	.grams code.on {
		background: var(--forest);
		color: var(--cream);
	}
	ol {
		margin: 0 -0.75rem;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr) 2.5rem;
		gap: 0 0.75rem;
		align-items: baseline;
		padding: 0.5rem 0.75rem;
		border-radius: var(--nook);
		font-size: 0.9375rem;
	}
	li.at {
		background: var(--mist);
	}
	.kind {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	li a {
		text-decoration: none;
	}
	b {
		display: block;
		overflow-wrap: anywhere;
	}
	small {
		display: block;
		color: var(--quiet);
		font-size: 0.8125rem;
	}
	.score {
		color: var(--quiet);
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	.none {
		font-weight: 700;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.25rem 1rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--line);
		color: var(--quiet);
		font-size: 0.875rem;
	}
	@media (max-width: 480px) {
		li {
			grid-template-columns: minmax(0, 1fr) 2.5rem;
		}
		.kind {
			grid-column: 1 / -1;
		}
	}
</style>
