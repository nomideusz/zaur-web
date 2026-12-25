<script lang="ts">
	// The letter somebody never sent, as it was before it was torn up.
	import { t } from '#lib/i18n';
	import post from '../rooms/post.webp';
	import { heart } from './stations';
</script>

<div class="sheet" style:background-image="url({post})" aria-hidden="true">
	<p>{t('letter.1')}</p>
	<p>{t('letter.2')}</p>
	<p>{t('letter.3')}</p>
	<svg viewBox="0 0 24 24"><path d={heart} /></svg>
</div>

<style>
	.sheet {
		width: 100%;
		aspect-ratio: 1.5;
		container-type: inline-size;
		position: relative;
		/* The middle of the postcard, without its stamp and its edge. */
		background-size: 170%;
		background-position: 24% 62%;
		color: #193e4a;
		text-align: left;
		user-select: none;
	}
	p {
		position: absolute;
		left: 8%;
		width: 84%;
		margin: 0;
		font: 600 8.6cqw/1 'Caveat', cursive;
		rotate: -1.6deg;
	}
	p:nth-child(1) { top: 9%; }
	p:nth-child(2) { top: 31%; }
	p:nth-child(3) { top: 67%; width: 80%; }
	svg {
		position: absolute;
		right: 9%;
		bottom: 11%;
		width: 9%;
		fill: none;
		stroke: #c2402a;
		stroke-width: 2;
		stroke-linejoin: round;
		rotate: 8deg;
	}
</style>
