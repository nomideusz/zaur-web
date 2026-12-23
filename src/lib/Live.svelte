<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { t } from '#lib/i18n';
	import Icon from '#lib/site/Icon.svelte';

	// A site running inside the page, at a desktop or a phone width. A click hands
	// it the pointer so it can be used without leaving; when the pointer leaves,
	// the page gets its scroll back. The capture shows until the visitor activates the frame.
	// A demo can name the address it stands in for (label).
	let { href, name, label, shot, phone }: { href: string; name: string; label?: string; shot?: string; phone?: string } = $props();

	const DESKTOP = 1280;
	const PHONE = 390;
	let mobile = $state(false);
	let active = $state(false);
	let touch = $state(false);
	let loaded = $state(false);
	// Keep the capture until activation. Blocked frames can also fire load.
	// The site is put in its frame only when the window comes near the screen, so
	// the first windows load alone instead of racing every site on the page.
	let near = $state(false);
	let w = $state(0);
	let h = $state(0);
	let screen: HTMLDivElement;
	let cover = $state<HTMLButtonElement>();
	let done = $state<HTMLButtonElement>();
	let frame = $state<HTMLIFrameElement>();
	// A framed site can focus itself as it loads, inert or not, and every key then
	// goes to a window nobody is using: the page's own shortcuts and scrolling stop.
	// Only the hand-off gives a site the keyboard, so anything else is handed back.
	let from: HTMLElement | null = null;
	const release = () => {
		if (active || !frame || document.activeElement !== frame) return;
		frame.blur();
		from?.focus({ preventScroll: true });
	};
	// Keyboard focus follows the hand-off: into the bar's Done, then back.
	const use = async () => {
		if (!loaded) return;
		active = true;
		await tick();
		done?.focus();
	};
	const finish = async () => {
		active = false;
		await tick();
		cover?.focus();
	};
	const host = $derived(label ?? new URL(href).host);
	// A window wider than a desktop gives the site its whole width, so it fills the
	// window at full size instead of floating in it.
	const vw = $derived(mobile ? PHONE : Math.max(DESKTOP, w));
	const s = $derived(w ? Math.min(1, w / vw) : 0.35);
	const left = $derived(Math.max(0, (w - vw * s) / 2));
	const still = $derived(mobile ? (phone ?? shot) : shot);
	const says = $derived(loaded ? t(touch ? 'live.tap' : 'live.click') : t(still ? 'live.loadingSite' : 'live.loading'));

	onMount(() => {
		mobile = matchMedia('(max-width: 600px)').matches;
		touch = matchMedia('(hover: none)').matches;
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				near = true;
				io.disconnect();
			},
			{ rootMargin: '50% 0px' }
		);
		io.observe(screen);
		// What had the keyboard just before: focus leaves it, and the window blurs, in one task.
		let left: HTMLElement | null = null;
		const leave = (e: FocusEvent) => {
			left = e.target as HTMLElement;
			setTimeout(() => (left = null));
		};
		// A task later: during the window's blur event the browser is still moving focus.
		const stolen = () => {
			from = left;
			setTimeout(release);
		};
		addEventListener('focusout', leave);
		addEventListener('blur', stolen);
		return () => {
			io.disconnect();
			removeEventListener('focusout', leave);
			removeEventListener('blur', stolen);
		};
	});
</script>

<!-- Leaving only drops the pointer hand-off; the cover button is the control. The
     toolbar counts as inside, or Done would go as the pointer reached it. A finger
     lifting also "leaves", so only a mouse or pen hands it back. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="live window" onpointerleave={(e) => e.pointerType !== 'touch' && (active = false)}>
	<div class="bar">
		<span class="host"><span class={['dot', { on: loaded }]} aria-hidden="true"></span>{host}</span>
		<!-- Before the switch, so coming and going it takes room from the host alone
		     and no button slides under the pointer. -->
		{#if active}<button type="button" class="act done" bind:this={done} onclick={finish}>{t('live.done')}</button>{/if}
		<span class="seg" role="group" aria-label={t('live.width', { name })}>
			<button type="button" aria-pressed={!mobile} onclick={() => (mobile = false)}>{t('live.desktop')}</button>
			<button type="button" aria-pressed={mobile} onclick={() => (mobile = true)}>{t('live.mobile')}</button>
		</span>
		<a class="open" href={href} target="_blank" rel="noopener" aria-label={t('live.open')} title={t('live.open')}><Icon name="open" /></a>
	</div>
	<div
		class="screen"
		bind:this={screen}
		bind:clientWidth={w}
		bind:clientHeight={h}
	>
		{#if !active && still}
			<img src={still} alt="" loading="lazy" decoding="async" style:left="{left}px" style:width="{vw * s}px" />
		{/if}
		{#if near}
			<iframe
				bind:this={frame}
				src={href}
				title={t('live.title', { name })}
				class={{ shown: loaded && (active || !still) }}
				inert={!active}
				style:left="{left}px"
				style:width="{vw}px"
				style:height="{h / s}px"
				style:transform="scale({s})"
				onload={() => {
					loaded = true;
					release();
				}}
			></iframe>
		{/if}
		{#if !active}
			<button type="button" class={['cover', { wait: !loaded }]} bind:this={cover} aria-disabled={!loaded} onclick={use} aria-label="{says}: {name}">
				<span class="act">{says}</span>
			</button>
		{/if}
	</div>
</div>

<style>
	.live {
		display: flex;
		flex-direction: column;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		min-height: 3rem;
		padding: 0.4rem 0.5rem 0.4rem 1rem;
		border-bottom: 1px solid var(--line);
		font-size: 0.875rem;
	}
	.host {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	/* Quiet and blinking while the site loads, green once it runs. */
	.dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		margin-right: 0.5rem;
		border-radius: 50%;
		background: var(--quiet);
		vertical-align: 0.05em;
		animation: wait 1s steps(2, jump-none) infinite;
	}
	.dot.on {
		background: var(--live);
		animation: none;
	}
	@keyframes wait {
		to {
			opacity: 0.25;
		}
	}
	.seg {
		flex-wrap: nowrap;
	}
	.done {
		min-height: 1.875rem;
		font-size: 0.875rem;
	}
	.open {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
	}
	.open:hover {
		background: var(--mist);
	}
	.screen {
		position: relative;
		flex: 1;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		background: var(--paper);
	}
	img,
	iframe {
		position: absolute;
		top: 0;
		display: block;
		background: var(--paper);
	}
	/* A capture keeps its own proportions; a taller screen shows it at the top. */
	img {
		height: auto;
	}
	iframe {
		border: 0;
		transform-origin: 0 0;
		visibility: hidden;
	}
	iframe.shown {
		visibility: visible;
	}
	/* The label sits in a corner, so a touch screen that always shows it still
	   shows the site. */
	.cover {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: end start;
		padding: 0.9rem;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.cover:focus-visible {
		outline-offset: -4px;
	}
	.cover span {
		opacity: 0;
		transition: opacity 0.15s;
	}
	.cover:hover span,
	.cover:focus-visible span,
	.wait span {
		opacity: 1;
	}
	.wait {
		cursor: progress;
	}
	@media (prefers-reduced-motion: reduce) {
		.dot {
			animation: none;
		}
	}
	/* A phone screen needs height more than width, but not the whole screen. */
	@media (max-width: 600px) {
		.screen {
			aspect-ratio: 4 / 5;
		}
		.bar {
			gap: 0.4rem;
		}
	}
	@media (hover: none) {
		.cover span {
			opacity: 1;
		}
	}
</style>
