<script lang="ts">
	// Jobs: a person's files as they lie on the disk, and as their owner sees them. The
	// wall is real AES-256-GCM made here in the tab, sealed anew with every lock, so no two
	// walls are alike. In the product the key comes from the person's passkey. The files lie
	// open until someone comes to read them, then the shutter falls.
	import { onMount } from 'svelte';
	import { pairs, t } from '#lib/i18n';
	import { solve } from './solved.svelte';
	import { whenSeen } from './view';

	const id = 'jobs';
	const rows = pairs(`play.${id}.rows`).map(([where, what]) => ({ where, what }));

	let wall = $state('');
	let open = $state(true);
	let held = $state(false);
	let key: CryptoKey | undefined;
	let since = 0;
	/** Long enough to have read something. */
	const READ = 700;

	async function seal() {
		key ??= await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
		const iv = crypto.getRandomValues(new Uint8Array(12));
		// Padded, as a database file is: a wall of it, whatever is inside.
		const plain = new Uint8Array(1800);
		plain.set(new TextEncoder().encode(JSON.stringify(rows)).slice(0, 1800));
		const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
		wall = btoa(String.fromCharCode(...iv, ...sealed));
	}
	function unlock() {
		stopDemo();
		since = performance.now();
		held = open = true;
	}
	function lock() {
		if (!held) return;
		held = open = false;
		seal();
		if (performance.now() - since > READ) solve(id, t(`play.${id}.won`));
	}
	const press = (e: KeyboardEvent) => {
		if (e.key !== ' ' && e.key !== 'Enter') return;
		e.preventDefault();
		if (!e.repeat) unlock();
	};

	let stopDemo = () => {};
	const demo = whenSeen((still) => {
		const timer = setTimeout(() => (open = false), still ? 0 : 600);
		stopDemo = () => clearTimeout(timer);
		return stopDemo;
	});
	onMount(() => {
		seal();
	});
</script>

<svelte:window onblur={lock} />

<div class="vault" {@attach demo}>
	<div class="files" class:open>
		<ul aria-hidden={!open}>
			{#each rows as r, i (i)}
				<li><b>{r.where}</b><span>{r.what}</span></li>
			{/each}
		</ul>
		<p class="wall" aria-hidden="true">{wall}</p>
	</div>
	<!-- A click from a screen reader has no hold in it: it opens, and the next one shuts. -->
	<button
		type="button"
		aria-pressed={held}
		onpointerdown={(e) => {
			e.currentTarget.setPointerCapture(e.pointerId);
			unlock();
		}}
		onpointerup={lock}
		onpointercancel={lock}
		onkeydown={press}
		onkeyup={(e) => {
			if (e.key !== ' ' && e.key !== 'Enter') return;
			e.preventDefault();
			lock();
		}}
		onclick={(e) => e.detail === 0 && e.isTrusted && (held ? lock() : unlock())}
		onblur={lock}
		oncontextmenu={(e) => e.preventDefault()}
	>
		<svg viewBox="0 0 32 16" aria-hidden="true"><circle cx="7" cy="8" r="5" /><path d="M12 8h18M25 8v5M20 8v4" /></svg>
		<span>{t(held ? `play.${id}.release` : `play.${id}.hold`)}</span>
	</button>
</div>

<style>
	.vault {
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
	}
	.files {
		position: relative;
		overflow: hidden;
	}
	ul {
		display: grid;
		height: 100%;
		grid-auto-rows: minmax(0, 1fr);
		background: var(--paper);
		color: var(--ink);
	}
	li {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 0.2rem;
		padding: 0.6rem 1.4vw;
	}
	li + li {
		border-top: var(--rule) solid var(--ink);
	}
	li b {
		font-weight: 800;
		font-size: max(1.375rem, 2.5vw);
		line-height: 1;
		letter-spacing: -0.035em;
	}
	/* The lock is a shutter: up as fast as a hand, down over whatever was read. */
	.wall {
		position: absolute;
		inset: 0;
		padding: 0.7vw 1.4vw;
		background: var(--ink);
		color: var(--paper);
		font-weight: 700;
		font-size: max(1rem, 1.75vw);
		line-height: 1.22;
		letter-spacing: 0.01em;
		word-break: break-all;
		overflow: hidden;
		clip-path: inset(0);
		transition: clip-path 260ms cubic-bezier(0.2, 0, 0, 1);
		user-select: none;
	}
	.open .wall {
		clip-path: inset(0 0 100% 0);
	}
	@media (prefers-reduced-motion: reduce) {
		.wall {
			transition: none;
		}
	}
	button {
		display: flex;
		align-items: center;
		gap: 1.2vw;
		min-height: 4rem;
		padding: 1vw 1.4vw;
		border: 0;
		border-top: var(--rule-heavy) solid var(--ink);
		background: var(--orange);
		color: var(--ink);
		font-weight: 800;
		font-size: max(1.5rem, 3vw);
		line-height: 1;
		letter-spacing: -0.035em;
		text-align: left;
		cursor: pointer;
		touch-action: none;
		user-select: none;
		-webkit-touch-callout: none;
	}
	button[aria-pressed='true'] {
		background: var(--lilac);
	}
	button:hover {
		background: var(--lilac);
	}
	.vault button:focus-visible {
		outline-color: var(--ink);
		outline-offset: -8px;
	}
	svg {
		flex: none;
		width: 2em;
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
	}
	@media (max-width: 900px) {
		.files {
			height: 21rem;
		}
		li,
		.wall,
		button {
			padding-inline: var(--gutter);
		}
		button {
			gap: 1rem;
			min-height: 4.5rem;
		}
	}
</style>
