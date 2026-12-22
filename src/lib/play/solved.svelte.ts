// Which toys a visitor has played to the end, and what each then says for itself. It
// fills the squares in the bar and the closing row, and lives as long as the page does:
// nothing is stored.
export const solved = $state<Record<string, boolean>>({});
export const won = $state<Record<string, string | undefined>>({});

/** Played to the end, by a hand and never by the toy itself. `says` takes the dare's place. */
export function solve(id: string, says: string) {
	solved[id] = true;
	won[id] = says;
}
/** The toy starts over: the dare stands again, the square stays filled. */
export function again(id: string) {
	won[id] = undefined;
}
