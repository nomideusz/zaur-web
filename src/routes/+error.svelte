<script lang="ts">
	// Where a wrong address leads: back in the valley, with Zaur looking around for it too.
	import { page } from '$app/state';
	import { to } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import { scenes } from '#lib/trail/scenes';
	import Vista from '#lib/trail/Vista.svelte';

	const why = $derived(page.status === 404 ? 'lost' : 'fell');
</script>

<svelte:head>
	<title>{t(`${why}.title`)} · Zaur</title>
	<meta name="description" content={t(`${why}.text`)} />
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main">
	<Vista scene={{ ...scenes.valley, rest: 'look_up' }}>
		<h1>{t(`${why}.title`)}</h1>
		<p>{t(`${why}.text`)}</p>
		<a class="act" href={to('/')}>{t('trail.top')}</a>
	</Vista>
</main>

<style>
	.act {
		margin-top: 1.5rem;
	}
	/* The picture runs straight into the foot of the page. */
	main {
		margin-bottom: calc(-1 * var(--space));
	}
</style>
