<script lang="ts">
	import type { Component } from 'svelte';
	import type { Play } from './journal.svelte';
	import Workshop from './Workshop.svelte';
	import Post from './Post.svelte';
	import Compass from './Compass.svelte';
	import Broadcast from './Broadcast.svelte';
	import Ruby from './Ruby.svelte';
	import Bowl from './Bowl.svelte';
	import Projector from './Projector.svelte';
	import Turntable from './Turntable.svelte';
	import Suitcase from './Suitcase.svelte';
	import Drawer from './Drawer.svelte';
	import Desk from './Desk.svelte';
	import Stairs from './Stairs.svelte';
	import Attic from './Attic.svelte';
	import Works from './Works.svelte';
	import Roof from './Roof.svelte';
	import Within from './Within.svelte';
	import Behind from './Behind.svelte';
	import Glass from './Glass.svelte';
	import Backstage from './Backstage.svelte';
	import Clouds from './Clouds.svelte';
	import Wings from './Wings.svelte';
	import Bench from './Bench.svelte';
	import Kitchen from './Kitchen.svelte';
	import Study from './Study.svelte';
	import Radio from './Radio.svelte';
	import Tower from './Tower.svelte';

	let { id, ...play }: Play & { id: string } = $props();
	const scenes: Record<string, Component<Play>> = {
		fixtar: Workshop, szkolyjogi: Bowl, zaur: Post, jobs: Compass, kompi: Broadcast,
		kruk: Ruby, kino: Projector, festivals: Turntable, contact: Suitcase,
		drawer: Drawer, desk: Desk, stairs: Stairs, attic: Attic, works: Works, roof: Roof,
		within: Within, behind: Behind, glass: Glass, backstage: Backstage, clouds: Clouds, wings: Wings, bench: Bench,
		kitchen: Kitchen, study: Study, radio: Radio, tower: Tower
	};
	const Inside = $derived(scenes[id]);
</script>

<Inside {...play} />
