<svg class="toggle" viewBox="0 0 24 24" aria-hidden="true">
	<path d="M4 12h16" />
	<path class="v" d="M12 4v16" />
</svg>

<style>
	.toggle {
		flex: none;
		width: max(2.25rem, 2.6vw);
		height: max(2rem, 2.4vw);
		padding: 0.35vw;
		border: var(--rule) solid var(--ink);
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.6;
	}
	:global(details[open] > summary) > .toggle .v {
		display: none;
	}
	/* Beside running text it is smaller. */
	:global(.how > summary) > .toggle {
		width: 1.5rem;
		height: 1.5rem;
		padding: 0.15rem;
		stroke-width: 2.5;
	}
</style>
