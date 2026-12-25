<script lang="ts">
	import { t } from '#lib/i18n';
	import Chamber from './Chamber.svelte';
	import Dial from './Dial.svelte';
	import type { Play } from './journal.svelte';
	import { bell, lamp as click } from './sound.svelte';
	import Spot from './Spot.svelte';
	import Thing from './Thing.svelte';
	import { hour } from './time';

	let { moving, journal }: Play = $props();
	let lamp = $state(true);
	/** The storm is still about: how bright the window is just now. */
	let bolt = $state(0);
	let calm = 3;
	function beat(dt: number) {
		calm -= dt;
		if (calm < 0) calm = 5 + Math.random() * 9;
		bolt = calm < 0.45 && Math.sin(calm * 40) > -0.2 ? calm * 2.2 : 0;
	}
</script>

<Chamber
	id="stairs"
	{moving}
	{beat}
	dark={lamp ? (journal.night ? 0.35 : 0) : 0.82}
	lamps={[
		{ at: [11.5, 55, 22, 40], on: lamp ? 0.35 : 0 },
		{ at: [83, 9, 13, 24], on: 0.6, flicker: true },
		{ at: [41.2, 60, 5, 42], on: 0.45, flicker: true },
		{ at: [15, 30, 34, 60], ink: [0.6, 0.85, 1], on: bolt }
	]}
>
	<Thing at={[50.3, 25.2, 9.6]} light={0.9}><Dial minutes={hour} /></Thing>
	<Spot at={[50.3, 25.2, 12, 24]} {journal} glint={journal.did('wind') && !journal.did('time')} label={t('object.hallclock')} press={() => bell(1)} />
	<Spot at={[11.5, 55, 12, 26]} {journal} glint={false} label={t('object.lamp')} press={() => ((lamp = !lamp), click())} />
	<Spot at={[77, 57, 26, 50]} {journal} to="attic" label={t('door.attic')} />
	<Spot at={[82, 17, 13, 32]} {journal} to="study" label={t('door.study')} />
	<Spot at={[37.8, 59, 11, 54]} {journal} to="kitchen" label={t('door.kitchen')} />
</Chamber>
