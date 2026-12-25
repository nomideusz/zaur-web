import { can, due, lit, open, pocket, scraps, step, type Item } from './quest';

const key = 'zaur-walk';

// One walk, including detours via the compass. It is kept in this browser once somebody has
// found something, so they can go on another day. Nothing is sent to a server.
export class Journal {
	found = $state.raw<string[]>([]);
	postcard = $state('');
	twilight = $state(false);
	moonlit = $state(false);
	freed = $state(false);
	lanterns = $state(0);
	/** The steps of quest.ts that are done, in the order they were. */
	done = $state.raw<string[]>([]);
	/** It is day again: morning came, or the lever by the clock has been pulled. */
	day = $state(false);
	/** For whoever listens to the page: what has just happened. */
	heard = $state('');
	/** Whoever is in the house came in by its own door, not through the letterbox. */
	front = $state(false);
	/** The step Zaur is looking at, since he was asked. */
	hint = $state('');

	/** What is held up to be looked at. */
	held = $state<Item>();
	pocket = $derived(pocket(this.done));
	/** Which pieces of the letter have been found. */
	scraps = $derived(scraps.flatMap((id, i) => (this.done.includes(id) ? [i] : [])));
	/** Night falls when the clock runs, and lasts until somebody sits down on the bench, or pulls the lever. */
	night = $derived(this.done.includes('time') && !this.day);

	remember(id: string) {
		if (!this.found.includes(id)) this.found = [...this.found, id];
	}
	did = (id: string) => this.done.includes(id);
	due = (id: string) => due(this.done, id);
	can = (id: string) => can(this.done, id);
	open = (room: string) => open(this.done, room);
	lit = (stop: string) => lit(this.done, stop);
	/** Does it if it can be done, and says whether it was. */
	do(id: string) {
		if (!this.can(id)) return false;
		this.done = [...this.done, id];
		this.hint = '';
		if (id === 'sit') this.day = true;
		if (step[id]!.lights) this.remember(step[id]!.lights!);
		return true;
	}

	/** Goes on where this browser left off. */
	recall() {
		try {
			const kept = JSON.parse(localStorage.getItem(key) ?? 'null');
			if (!Array.isArray(kept?.done)) return;
			// Only what can have happened, in an order it can have happened in.
			const done: string[] = [];
			for (const id of kept.done) if (step[id] && can(done, id)) done.push(id);
			this.done = done;
			this.day = typeof kept.day === 'boolean' ? kept.day : done.includes('sit');
			this.twilight = !!kept.twilight;
			this.moonlit = !!kept.moonlit;
			this.lanterns = Math.min(12, Number(kept.lanterns) || 0);
			if (Array.isArray(kept.found)) this.found = kept.found.filter((id: unknown) => typeof id === 'string' && /^[a-z]+$/.test(id));
			// It is drawn into the page as a path, so nothing but a path is taken.
			if (typeof kept.postcard === 'string' && /^[\d\s.,MLlcZz-]*$/.test(kept.postcard)) this.postcard = kept.postcard;
		} catch {
			// Storage can be closed to a page; then every visit is the first.
		}
	}
	keep() {
		const { done, day, twilight, moonlit, lanterns, found, postcard } = this;
		if (!done.length) return;
		try {
			localStorage.setItem(key, JSON.stringify({ done, day, twilight, moonlit, lanterns, found, postcard }));
		} catch {
			// Kept for this visit only.
		}
	}
	/** Everything back in its place. */
	forget() {
		this.found = this.done = [];
		this.postcard = this.heard = this.hint = '';
		this.twilight = this.moonlit = this.freed = this.day = false;
		this.lanterns = 0;
		try {
			localStorage.removeItem(key);
		} catch {
			// There was nothing kept.
		}
	}
}

export type Play = {
	moving: boolean;
	journal: Journal;
	discover: () => void;
};

export function focus(el: HTMLElement) {
	el.focus({ preventScroll: true });
}
