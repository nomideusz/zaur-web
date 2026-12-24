/** Seven valves in a row: touching one changes it, and whichever stand beside it. */
export const touch = (row: readonly boolean[], i: number) => row.map((on, k) => (Math.abs(k - i) < 2 ? !on : on));
export const alight = (row: readonly boolean[]) => row.every(Boolean);
/** Somebody has touched three of them. Whatever is done after that can be undone. */
export const start = [1, 3, 6].reduce<boolean[]>(touch, Array(7).fill(true));
