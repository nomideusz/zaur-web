<script lang="ts">
	// A deeper room: its picture with depth where the graphics card can draw it, and the plain
	// picture with darkness and light laid over it where not. What stands in the room goes on
	// top, and moves with the place it stands at.
	import { setContext, type Snippet } from 'svelte';
	import type { Chamber, Look } from '../film/chamber';

	let { id, moving, dark = 0, lamps = [], wheels = [], front, drift, gone, bird, beat, plain, children }: Partial<Look> & {
		id: string;
		moving: boolean;
		/** Called for every frame drawn, with the seconds since the last one. */
		beat?: (dt: number) => void;
		/** What the picture needs while nothing else can draw it. */
		plain?: Snippet;
		children?: Snippet;
	} = $props();
	/** Light keeps the dark off. */
	const shade = $derived(lamps.map(({ at: [x, y, rx, ry], on }) => `radial-gradient(${rx}% ${ry}% at ${x}% ${y}%, rgb(0 0 0 / ${1 - 0.95 * on}), black)`).join(', '));

	let deep = $state.raw<Chamber>();
	let near = $state.raw<(x: number, y: number) => number>(() => 0.62);
	setContext('near', (x: number, y: number) => near(x, y));

	function enter(node: HTMLElement) {
		const things = node.nextElementSibling as HTMLElement;
		const room = node.closest<HTMLElement>('.room')!;
		const view = node.closest<HTMLElement>('.aperture')!;
		let left = false;
		let turning = 0;
		let made: Chamber | undefined;
		const size = () => made?.size();
		const reach = (event: PointerEvent) => {
			if (event.pointerType !== 'touch') made?.lean((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
		};
		// On a narrow screen the room is wider than the window, and looking round is leaning too.
		const pan = () => made?.lean((view.scrollLeft / Math.max(1, view.scrollWidth - view.clientWidth)) * 2 - 1, 0);
		void import('../film/chamber')
			.then(async ({ chamber, lean }) => {
				const all = await chamber();
				const set = await all.load(id);
				if (left) return;
				made = all;
				near = set.near;
				made.enter(set);
				node.append(made.canvas);
				made.size();
				addEventListener('resize', size);
				room.addEventListener('pointermove', reach);
				view.addEventListener('scroll', pan, { passive: true });
				let last = performance.now();
				const draw = (now: number) => {
					const at = made!.draw(now, true, { dark, lamps, wheels, front, drift, gone, bird });
					things.style.setProperty('--lx', `${(-at.x * lean.x * things.offsetWidth).toFixed(2)}px`);
					things.style.setProperty('--ly', `${(-at.y * lean.y * things.offsetHeight).toFixed(2)}px`);
					beat?.(Math.min(0.05, (now - last) / 1000));
					last = now;
				};
				draw(last);
				deep = made;
				turning = requestAnimationFrame(function live(now) {
					turning = requestAnimationFrame(live);
					draw(now);
				});
			})
			.catch((error) => console.warn('This room stays a picture.', error));
		return () => {
			left = true;
			cancelAnimationFrame(turning);
			removeEventListener('resize', size);
			room.removeEventListener('pointermove', reach);
			view.removeEventListener('scroll', pan);
			if (made && made.canvas.parentElement === node) made.canvas.remove();
			deep = undefined;
		};
	}
</script>

{#if !deep}
	{#if gone}<div class="gone" style:opacity={gone.on} style:--x="{gone.at[0]}%" style:--y="{gone.at[1]}%" style:--rx="{gone.at[2]}%" style:--ry="{gone.at[3]}%" style:--dx={gone.from[0]} style:--dy={gone.from[1]}></div>{/if}
	<div class="dark" style:opacity={dark * 0.85} style:mask-image={shade || undefined}></div>
	{#each lamps as { at: [x, y, rx, ry], on }, i (i)}
		<div class="glow" style:left="{x - rx}%" style:top="{y - ry}%" style:width="{rx * 2}%" style:height="{ry * 2}%" style:opacity={on * 0.75}></div>
	{/each}
{/if}
{#if moving}<div class={['deep', { shown: deep }]} {@attach enter}></div>{/if}
<div class="things">{#if !deep}{@render plain?.()}{/if}{@render children?.()}</div>

<style>
	.deep,
	.dark,
	.gone,
	.things {
		position: absolute;
		inset: 0;
	}
	.deep {
		opacity: 0;
	}
	.shown {
		opacity: 1;
		transition: opacity 0.4s;
	}
	.deep :global(canvas) {
		display: block;
		width: 100%;
		height: 100%;
	}
	.dark {
		background: #14294a;
		mask-composite: intersect;
		mix-blend-mode: multiply;
		transition: opacity 1.2s;
	}
	.glow {
		position: absolute;
		pointer-events: none;
		background: radial-gradient(closest-side, #ffd48a, #ffae5a66 45%, transparent);
		mix-blend-mode: soft-light;
		transition: opacity 0.5s;
	}
	/* What has been taken is covered by the leaves beside it. */
	.gone {
		background: var(--negative) calc(var(--w) * var(--dx) * -0.01) calc(var(--h) * var(--dy) * -0.01) / var(--w) var(--h);
		mask-image: radial-gradient(var(--rx) var(--ry) at var(--x) var(--y), black 70%, transparent);
	}
	/* What stands on top of the picture says itself what can be pressed. */
	.things {
		pointer-events: none;
	}
	.things :global(:is(button, a)) {
		pointer-events: auto;
	}
</style>
