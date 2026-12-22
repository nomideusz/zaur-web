import type { Attachment } from 'svelte/attachments';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Runs `start` once, when the middle of the screen reaches the toy, so a visitor who
 * only scrolls still sees each one make its point. `still` asks for the end state at
 * once. What `start` returns is called when the toy goes.
 */
export const whenSeen = (start: (still: boolean) => void | (() => void)): Attachment => {
	return (node) => {
		let stop: void | (() => void);
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				io.disconnect();
				stop = start(reducedMotion());
			},
			{ rootMargin: '-35% 0px -35% 0px' }
		);
		io.observe(node);
		return () => {
			io.disconnect();
			stop?.();
		};
	};
};

/** Calls `step` with 0 to 1 over `ms`, eased out, then `done`. Returns a way to stop it. */
export function tween(ms: number, step: (p: number) => void, done?: () => void) {
	const began = performance.now();
	let frame = requestAnimationFrame(function tick(now) {
		const p = Math.min(1, Math.max(0, (now - began) / ms));
		step(1 - (1 - p) ** 3);
		if (p < 1) frame = requestAnimationFrame(tick);
		else done?.();
	});
	return () => cancelAnimationFrame(frame);
}

/** The day data was read, for the end of a sentence: a language that closes its dates with a stop doesn't get two. */
export const dayOf = (iso: string, locale: string) =>
	new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/\.$/, '');
