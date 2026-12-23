<script lang="ts">
	// What just ran, newest first: the package, the call and what it returned.
	// A log, not an announcement: a screen reader reads it on request, not at every
	// slider step, and each demo says its result in words of its own.
	let {
		lines,
		label,
		empty = ''
	}: {
		lines: { id: number; pkg: string; call: string; out: string; stopped?: boolean }[];
		label: string;
		empty?: string;
	} = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (it scrolls, so a keyboard must reach it) -->
<div class="tape" role="log" aria-live="off" aria-label={label} tabindex="0">
	<ol>
		{#each lines as l (l.id)}
			<li class={{ stopped: l.stopped }}>
				<span class="pkg">{l.pkg}</span>
				<code>{l.call}</code>
				<b>→ {l.out}</b>
			</li>
		{:else}
			<li class="none">{empty}</li>
		{/each}
	</ol>
</div>

<style>
	.tape {
		height: 100%;
		min-height: 12rem;
		overflow: auto;
		background: var(--forest);
		color: var(--cream);
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
		scrollbar-color: rgb(250 249 244 / 0.35) transparent;
	}
	.tape:focus-visible {
		outline-offset: -4px;
	}
	ol {
		margin: 0;
		padding: 0 0 1.5rem;
		list-style: none;
	}
	/* The older lines sink into the dark, and none is cut through its letters. */
	.tape::after {
		content: '';
		position: sticky;
		bottom: 0;
		display: block;
		height: 3rem;
		margin-top: -3rem;
		background: linear-gradient(transparent, var(--forest) 85%);
		pointer-events: none;
	}
	li {
		padding: 0.55rem 1.25rem 0.6rem;
		overflow-wrap: anywhere;
	}
	li + li {
		border-top: 1px solid rgb(250 249 244 / 0.14);
	}
	.pkg {
		display: block;
		color: rgb(250 249 244 / 0.7);
		font-size: 0.8125rem;
	}
	code {
		font: inherit;
	}
	b {
		display: block;
		font-weight: 700;
	}
	/* The ledger refusing a replay is the package's whole point: it is the one thing lit. */
	.stopped b {
		color: var(--dawn);
	}
	.none {
		color: rgb(250 249 244 / 0.7);
	}
</style>
