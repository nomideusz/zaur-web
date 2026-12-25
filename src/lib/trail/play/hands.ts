import { on } from 'svelte/events';

export type Point = { x: number; y: number; angle: number };
type Grip = {
	start?: (at: Point) => void;
	move?: (at: Point, from: Point, turn: number) => void;
	end?: (at: Point, dragged: boolean) => void;
	tap?: () => void;
};

// Measure against the actual object, including while the camera is approaching.
// Unwrap the angle across north so a wheel can turn through multiple revolutions.
export function grip({ start, move, end, tap }: Grip) {
	return (node: HTMLButtonElement) => {
		let held: number | undefined;
		let first: Point;
		let previous = 0;
		let dragged = false;
		let skip = false;
		function point(e: PointerEvent): Point {
			const box = node.getBoundingClientRect();
			const x = (e.clientX - box.left) / box.width;
			const y = (e.clientY - box.top) / box.height;
			return { x, y, angle: Math.atan2(x - .5, .5 - y) * 180 / Math.PI };
		}
		function release(e: PointerEvent) {
			if (held !== e.pointerId) return;
			held = undefined;
			skip = dragged;
			end?.(point(e), dragged);
		}
		const remove = [
			on(node, 'pointerdown', (e) => {
				if (held !== undefined || e.button !== 0) return;
				held = e.pointerId;
				first = point(e);
				previous = first.angle;
				skip = dragged = false;
				node.setPointerCapture(held);
				start?.(first);
			}),
			on(node, 'pointermove', (e) => {
				if (held !== e.pointerId) return;
				const at = point(e);
				if (!dragged && Math.hypot(at.x - first.x, at.y - first.y) < .014) return;
				dragged = true;
				move?.(at, first, (at.angle - previous + 540) % 360 - 180);
				previous = at.angle;
			}),
			on(node, 'pointerup', release),
			on(node, 'pointercancel', release),
			on(node, 'lostpointercapture', release),
			on(node, 'click', (e) => {
				if (!skip || !e.detail) tap?.();
				skip = false;
			})
		];
		return () => remove.forEach((off) => off());
	};
}

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export function arrows(e: KeyboardEvent, change: (direction: number) => void) {
	const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
	if (!direction) return;
	e.preventDefault();
	change(direction);
}

/** On a narrow screen a room is wider than what is seen of it: turns to something that happened beside. */
export function turnTo(what: string, moving: boolean) {
	document.querySelector(`.room .${what}`)?.scrollIntoView({ behavior: moving ? 'smooth' : 'instant', block: 'nearest', inline: 'center' });
}
