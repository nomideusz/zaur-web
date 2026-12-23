// Whatever moves by itself on the trail moves in the wind: the flag, the rain, the
// lanterns, the film on the screen. One switch stops all of it, and is remembered.
const key = 'zaur-wind';

export const wind = $state({ on: true });

export function recall() {
	try {
		wind.on = localStorage.getItem(key) !== 'still';
	} catch {
		// Storage can be closed to a page; then it simply blows.
	}
}

export function turn() {
	wind.on = !wind.on;
	try {
		if (wind.on) localStorage.removeItem(key);
		else localStorage.setItem(key, 'still');
	} catch {
		// Kept for this visit only.
	}
}
