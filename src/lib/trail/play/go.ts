import { goto } from '$app/navigation';
import { warm } from '../rooms';

let going = false;
/** One room further in, through this place in the picture. The way back is the browser's own. */
export async function visit(room: string, through?: HTMLElement) {
	if (going) return;
	going = true;
	try {
		// Nobody stands in the dark while the next room is fetched; not for long, though.
		await Promise.race([warm(room), new Promise((go) => setTimeout(go, 1500))]);
		const picture = through?.closest<HTMLElement>('.moving .negative');
		if (picture && through) {
			const box = picture.getBoundingClientRect();
			const at = through.getBoundingClientRect();
			const origin = `${at.left + at.width / 2 - box.left}px ${at.top + at.height / 2 - box.top}px`;
			// Not waited for by an event: a tab in the background never finishes an animation.
			picture.animate([{ transformOrigin: origin, transform: 'none' }, { transformOrigin: origin, transform: 'scale(1.7)', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.5,.02,.6,1)', fill: 'forwards' });
			await new Promise((go) => setTimeout(go, 340));
		}
		await goto(location.href, { shallow: true, state: { room } });
	} finally {
		going = false;
	}
}
