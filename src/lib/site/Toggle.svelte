<svg class="toggle" viewBox="0 0 24 24" aria-hidden="true">
	<path d="M4 12h16" />
	<path class="v" d="M12 4v16" />
</svg>

<style>
	.toggle {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0.6rem;
		border-radius: 50%;
		background: var(--mist);
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
		transition: background-color 160ms;
	}
	:global(summary:hover) > .toggle {
		background: var(--mist-lit);
	}
	.v {
		transform-origin: center;
		transition: scale 160ms;
	}
	:global(details[open] > summary) > .toggle .v {
		scale: 1 0;
	}
	/* Beside running text it is smaller. */
	:global(.how > summary) > .toggle {
		width: 1.625rem;
		height: 1.625rem;
		padding: 0.4rem;
		stroke-width: 3;
	}
	@media (prefers-reduced-motion: reduce) {
		.v {
			transition: none;
		}
	}
</style>
