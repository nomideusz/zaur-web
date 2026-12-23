import { onMount } from 'svelte';

/**
 * Each package's version: the one npm had when the page was built, and the one it has
 * now once the page is open. Returns how to read it; a dash where npm can't be reached.
 */
export function npmVersions(built: Record<string, string>, ids: string[]) {
	const versions = $state<Record<string, string>>({ ...built });
	const npm = $state({ down: false });
	onMount(() => {
		for (const id of ids) {
			fetch(`https://registry.npmjs.org/@nomideusz/${id}/latest`)
				.then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
				.then((j) => (versions[id] = j.version))
				.catch(() => (npm.down = true));
		}
	});
	return (id: string) => versions[id] ?? (npm.down ? '—' : '…');
}
