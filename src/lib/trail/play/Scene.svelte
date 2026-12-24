<script lang="ts">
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

	let { id, ...play }: Play & { id: string } = $props();
	const scenes: Record<string, typeof Workshop> = {
		fixtar: Workshop, szkolyjogi: Bowl, zaur: Post, jobs: Compass, kompi: Broadcast,
		kruk: Ruby, kino: Projector, festivals: Turntable, contact: Suitcase
	};
	const Inside = $derived(scenes[id]);
</script>

<Inside {...play} />
