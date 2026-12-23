<script lang="ts" module>
	// Opened from the bar and the / and Ctrl+K keys. From svelte-search's own row it opens
	// with its workings on show: what each word became, and why a row was found.
	export const palette = $state({ open: false, workings: false });
</script>

<script lang="ts">
	// svelte-search running the page: everything listed here, matched in the browser
	// by lib/find on the package's own pure pieces.
	import { tick } from 'svelte';
	import { to } from '#lib/catalog';
	import { fold, gramsOf, indexed, search as match, tokensOf, type Entry, type Result } from '#lib/find';
	import { t } from '#lib/i18n';
	import Icon from '#lib/site/Icon.svelte';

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
			templates = rows.map((r) => ({ kind: 'template', name: r.name, text: r.desc, words: r.slug, href: `${to('/templates')}#tpl-${r.slug}` }));
		} catch {
			asked = false;
		}
	};

	let dialog = $state<HTMLDialogElement>();
	let box = $state<HTMLInputElement>();
	let list = $state<HTMLOListElement>();
	let q = $state('');
	let at = $state(0);

	// Words that find something in every language; or, for the workings, a folded Polish
	// name, a Polish word for an English one, two typos.
	const tries = $derived(palette.workings ? ['szkoly', 'kalendarz', 'metabse', 'chromiun'] : ['jogi', 'mail', 'svelte', 'postgres']);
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
		if (list) list.scrollTop = 0;
	});
	const shut = () => {
		palette.open = palette.workings = false;
	};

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
	async function onnav(e: KeyboardEvent) {
		// A search field's Esc only clears its text; here it closes, as the footer says.
		if (e.key === 'Escape') {
			e.preventDefault();
			palette.open = false;
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			if (shown.length) at = (at + (e.key === 'ArrowDown' ? 1 : shown.length - 1)) % shown.length;
			await tick();
			list?.children[at]?.scrollIntoView({ block: 'nearest' });
		} else if (e.key === 'Enter' && shown[at]) {
			e.preventDefault();
			go(shown[at].href);
		}
	}
	/** A real click on a real anchor: the page's own handler opens any fold the row sits in. */
	function go(href: string) {
		// Shut before the click: closing gives the focus back, and the link then takes it along.
		dialog?.close();
		const a = document.createElement('a');
		a.href = href;
		document.body.append(a);
		a.click();
		a.remove();
	}
</script>

<svelte:window onkeydown={onkey} />

<dialog bind:this={dialog} class="palette" aria-labelledby="palette-label" onclose={shut} onclick={(e) => e.target === dialog && dialog.close()}>
	<div class={['inner', { workings: palette.workings }]}>
		<div class="ask">
			<label id="palette-label" for="palette-q">{t('palette.label')}</label>
			<input
				class="field"
				id="palette-q"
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
			<button class="shut" type="button" aria-label={t('trail.close')} title={t('trail.close')} onclick={() => dialog?.close()}><Icon name="close" /></button>
		</div>

		{#if tokensOf(q).length}
			<p class="how" aria-live="polite">
				{#if palette.workings}normalize → <code>{fold(q)}</code> ·{/if}
				{t('palette.meta', { count: found.length, total: entries.length })}
			</p>
			{#if palette.workings}
				<p class="grams">
					<span>{t('palette.trigrams')}</span>
					{#each grams as g (g)}<code class={{ on: shared.has(g) }}>{g}</code>{/each}
				</p>
			{/if}
			{#if !found.length}<p class="none">{t('palette.none', { q: q.trim() })}</p>{/if}
		{:else}
			<div class="seg" role="group" aria-label={t('palette.try')}>
				<span aria-hidden="true">{t('palette.try')}</span>
				{#each tries as x (x)}<button type="button" onclick={() => { q = x; box?.focus(); }}>{x}</button>{/each}
			</div>
			{#if palette.workings}<p class="how">{t('palette.hint')}</p>{/if}
		{/if}

		<ol id="palette-results" bind:this={list} role="listbox" aria-label={t('palette.label')}>
			{#each shown as r, i (r.href)}
				<li id="palette-{i}" role="option" aria-selected={i === at} class={{ at: i === at }}>
					<span class="kind">{t(`palette.kind.${r.kind}`)}</span>
					<a href={r.href} tabindex="-1" onclick={(e) => { e.preventDefault(); go(r.href); }} onpointermove={() => (at = i)}>
						<b>{r.name}</b>
						<small>{palette.workings ? why(r) : r.text}</small>
					</a>
					{#if palette.workings}<span class="score">{score.format(r.score)}</span>{/if}
				</li>
			{/each}
		</ol>

		<p class="foot"><a href="{to('/packages')}#pkg-svelte-search" onclick={() => dialog?.close()}>svelte-search</a><span class="keys">{t('palette.keys')}</span></p>
	</div>
</dialog>

<style>
	.palette {
		width: min(44rem, calc(100vw - 2rem));
		max-width: none;
		max-height: none;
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
	/* Only the rows scroll: the question and the way out stay where they are. */
	.inner {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		max-height: min(80vh, 44rem);
		padding: clamp(1.1rem, 3vw, 1.75rem);
	}
	.ask {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 0.75rem;
		font-weight: 700;
		font-size: 1.375rem;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}
	.ask .field {
		grid-area: 2 / 1 / auto / -1;
		width: 100%;
		height: 3.25rem;
		padding-inline: 1.1rem;
		font-weight: 500;
		font-size: 1.25rem;
	}
	/* One cross is enough, and it is the one that shuts. */
	.field::-webkit-search-cancel-button {
		display: none;
	}
	.shut {
		grid-area: 1 / 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: -0.6rem -0.75rem -0.6rem 0;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: inherit;
		font-size: 1rem;
		cursor: pointer;
	}
	.shut:hover {
		background: var(--mist);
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
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin: 0 -0.75rem;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		gap: 0 0.75rem;
		align-items: baseline;
		padding: 0.5rem 0.75rem;
		border-radius: var(--nook);
		font-size: 0.9375rem;
	}
	.workings li {
		grid-template-columns: 5.5rem minmax(0, 1fr) 2.5rem;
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
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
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
	/* No keys to press where there are none. */
	@media (hover: none), (pointer: coarse) {
		.keys {
			display: none;
		}
	}
	@media (max-width: 480px) {
		.palette {
			margin-top: 1rem;
		}
		.inner {
			max-height: calc(100dvh - 2rem);
		}
		li {
			grid-template-columns: minmax(0, 1fr);
		}
		.workings li {
			grid-template-columns: minmax(0, 1fr) 2.5rem;
		}
		.kind {
			grid-column: 1 / -1;
		}
	}
</style>
