<script lang="ts">
	import { t } from '#lib/i18n';
	import { to } from '#lib/catalog';

	// What is known of a product or a site, as label and value; the packages it runs come last.
	let { specs, uses = [], total }: { specs: [string, string][]; uses?: string[]; total: number } = $props();
</script>

<dl>
	{#each specs as [k, v], i (i)}<div><dt>{k}</dt><dd>{v}</dd></div>{/each}
	{#if uses.length}<div><dt>{t('nav.packages')}</dt><dd><a href={to('/packages')}>{uses.length} / {total}</a></dd></div>{/if}
</dl>

<style>
	dl {
		margin: 1rem 0 0;
		font-size: 0.9375rem;
	}
	div {
		display: grid;
		grid-template-columns: 6.5rem 1fr;
		gap: 0.75rem;
		padding: 0.25rem 0;
		border-top: 1px solid color-mix(in srgb, var(--ink) 25%, transparent);
	}
	dt {
		color: var(--quiet);
	}
	/* Inter Tight sets about 1.3 characters to the ch: 54ch holds a line near 70. */
	dd {
		max-width: 54ch;
	}
</style>
