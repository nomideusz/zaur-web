// One walk, including detours via the compass. Nothing is sent to a server.
export class Journal {
	found = $state.raw<string[]>([]);
	postcard = $state('');
	twilight = $state(false);
	moonlit = $state(false);
	freed = $state(false);
	lanterns = $state(0);

	remember(id: string) {
		if (!this.found.includes(id)) this.found = [...this.found, id];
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
