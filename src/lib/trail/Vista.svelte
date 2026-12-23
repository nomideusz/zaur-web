<script lang="ts">
	// The head of a page beside the trail: its own place, its name in the sky over it, and
	// Zaur coming down the path. He walks on as the page scrolls away from him.
	import { onMount, type Snippet } from 'svelte';
	import { pathAt, type Scene } from './scenes';
	import Zaur from './Zaur.svelte';

	let { scene, children }: { scene: Scene; children: Snippet } = $props();

	let vista: HTMLElement;
	let art: HTMLDivElement;
	let walker: HTMLDivElement;
	let step = $state(0);
	let left = $state(false);
	let here = $state(false);

	onMount(() => {
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let x = 0;
		let last = 0;
		let frame = 0;
		let walked = 0;

		const stand = () => vista.clientWidth * (vista.clientWidth < innerHeight ? 0.24 : 0.27);
		const place = () => {
			walker.style.left = `${x}px`;
			walker.style.top = `${art.offsetTop + pathAt(scene, (x - art.offsetLeft) / art.offsetWidth) * art.offsetHeight}px`;
		};
		const tick = (now: number) => {
			frame = 0;
			const width = vista.clientWidth;
			const gone = Math.min(1, Math.max(0, scrollY / vista.offsetHeight));
			const target = stand() + (still.matches ? 0 : width * 0.42 * gone);
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const gap = target - x;
			// A stroll, or a trot when the page has run ahead of him.
			const most = Math.max(width * 0.17, Math.abs(gap) * 2) * dt;
			const moved = still.matches ? gap : Math.min(most, Math.max(-most, gap));
			x += moved;
			place();
			if (Math.abs(target - x) < 0.5) return void (step = 0);
			left = moved < 0;
			walked += Math.abs(moved);
			step = 1 + (Math.floor(walked / (width < 700 ? 15 : 26)) % 2);
			frame = requestAnimationFrame(tick);
		};
		const wake = () => {
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		};

		x = still.matches || scrollY > 40 ? stand() : -walker.offsetWidth;
		place();
		here = true;
		wake();
		const resize = new ResizeObserver(() => {
			place();
			wake();
		});
		resize.observe(vista);
		addEventListener('scroll', wake, { passive: true });
		return () => {
			removeEventListener('scroll', wake);
			resize.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<svelte:head>
	<link rel="preload" href={scene.art} as="image" fetchpriority="high" />
	<meta name="theme-color" content={scene.sky} />
</svelte:head>

<header class={['vista', { night: scene.night }]} style:--sky={scene.sky} style:--foot={scene.road[1]} bind:this={vista}>
	<div class="art" style:background-image="url({scene.tiny})" bind:this={art}>
		<img src={scene.art} alt="" width="1672" height="941" fetchpriority="high" />
		<i style:background-image="url({scene.art})"></i>
	</div>
	<div class="copy">{@render children()}</div>
	<div class={['walker', { here }]} bind:this={walker}><Zaur {step} facingLeft={left} rest={scene.rest} /></div>
</header>

<style>
	.vista {
		--height: clamp(30rem, 80svh, 56rem);
		--ah: max(var(--height) * 1.06, min(56.4vw, var(--height) * 1.3));
		--aw: calc(var(--ah) * 1.7769);
		position: relative;
		height: var(--height);
		overflow: clip;
		background: var(--sky);
	}
	.night {
		color: var(--cream);
	}
	.night .copy :global(h1) {
		color: var(--ember);
	}
	.night .copy :global(.act) {
		border-color: var(--ember);
		background: var(--ember);
		color: var(--forest);
	}
	.night .copy :global(.act:hover) {
		border-color: var(--dawn);
		background: var(--dawn);
	}
	.night .copy :global(.act:focus-visible) {
		outline-color: var(--cream);
	}
	.art {
		position: absolute;
		right: 0;
		bottom: 0;
		width: var(--aw);
		height: var(--ah);
		background-size: 100% 100%;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
	}
	/* On a very wide screen the picture goes on past its left edge, mirrored. */
	i {
		position: absolute;
		top: 0;
		right: calc(100% - 1px);
		width: 40%;
		height: 100%;
		scale: -1 1;
		background-size: var(--aw) var(--ah);
	}
	/* Keep the sky clear behind the menu. */
	.vista::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(var(--sky), transparent max(22%, 1.65 * var(--bar)));
		pointer-events: none;
	}
	.copy {
		position: absolute;
		z-index: 1;
		top: calc(var(--bar) + (var(--height) - var(--bar)) * 0.28);
		left: var(--edge);
		width: 44%;
		translate: 0 -50%;
	}
	.copy :global(h1) {
		margin-left: -0.04em;
		font-size: min(6.2vw, 9.8svh, 5.6rem);
		line-height: 0.98;
	}
	.copy :global(p) {
		max-width: min(36vw, 42ch);
		margin-top: clamp(0.7rem, 2svh, 1.5rem);
		font-size: clamp(1.05rem, min(1.5vw, 2.6svh), 1.5rem);
		line-height: 1.42;
	}
	.walker {
		position: absolute;
		z-index: 1;
		left: 27%;
		top: calc(var(--height) - var(--ah) * (1 - var(--foot)));
		width: clamp(68px, 9svh, 106px);
		translate: -50% -98%;
	}
	/* He comes in from the left once the page is awake; until then nobody is there. */
	@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
		.walker:not(.here) {
			visibility: hidden;
		}
	}
	.walker::before {
		content: '';
		position: absolute;
		z-index: -1;
		bottom: 0;
		left: 16%;
		width: 68%;
		height: 9%;
		border-radius: 50%;
		background: #241e1988;
		filter: blur(3px);
	}
	/* Squarer screens leave less sky beside the place: the words start higher and run
	   narrower, and a little more of the sky comes down behind them. */
	@media (max-aspect-ratio: 3/2) and (min-aspect-ratio: 1/1) {
		.vista::after {
			background:
				linear-gradient(var(--sky), transparent max(22%, 1.65 * var(--bar))),
				radial-gradient(48% 52% at 6% 40%, color-mix(in srgb, var(--sky) 58%, transparent) 45%, transparent);
		}
		.copy {
			top: calc(var(--bar) + 3svh);
			translate: 0;
		}
		.copy :global(h1) {
			font-size: min(6.2vw, 10svh, 6rem);
		}
		.copy :global(p) {
			max-width: 31vw;
		}
	}
	/* Upright screens: the words stand in open sky, and the picture lies under it. */
	@media (max-aspect-ratio: 1/1), (max-width: 900px) and (max-aspect-ratio: 5/4) {
		.vista {
			--height: max(84svh, 34rem);
			--ah: min(54svh, 126vw);
		}
		.art {
			right: auto;
			left: max(100% - var(--aw), 64% - 0.77 * var(--aw));
		}
		.art::after {
			content: '';
			position: absolute;
			inset: -1px 0 78% -40%;
			background: linear-gradient(var(--sky), transparent);
		}
		.copy {
			top: calc(var(--bar) + 4svh);
			width: auto;
			right: var(--edge);
			translate: 0;
		}
		.copy :global(h1) {
			font-size: min(12.6vw, 5rem);
		}
		/* The longest words of the five languages: a third line would stand in the clouds. */
		:global(:lang(uk)) .copy :global(h1) {
			font-size: min(12.6vw, 4.2rem);
		}
		.copy :global(p) {
			max-width: 38ch;
			font-size: clamp(1.05rem, 4.2vw, 1.35rem);
		}
		.walker {
			left: 24%;
			width: 64px;
		}
	}
	@media (max-height: 539px) and (orientation: landscape), (max-height: 640px) and (max-width: 900px) and (orientation: landscape) {
		.vista {
			--height: 25rem;
		}
		/* A phone on its side: the words lie low and wide, over the roofs and the train. */
		.vista::after {
			background:
				linear-gradient(var(--sky), transparent 40%), linear-gradient(90deg, color-mix(in srgb, var(--sky) 90%, transparent) max(36%, 21rem), transparent max(72%, 34rem));
			mask-image: linear-gradient(black 60%, transparent 84%);
		}
		.copy {
			top: calc(var(--bar) + 0.3rem);
			right: var(--edge);
			width: auto;
			translate: 0;
		}
		.copy :global(h1) {
			max-width: 52vw;
			font-size: min(5.6vw, 2.6rem);
		}
		.copy :global(p) {
			max-width: min(50vw, 30rem);
			margin-top: 0.4rem;
			font-size: 0.95rem;
			line-height: 1.36;
		}
	}
</style>
