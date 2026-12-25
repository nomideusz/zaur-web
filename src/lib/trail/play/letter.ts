// The letter, torn twice across. Everything is in percent of the whole sheet.
type Point = [x: number, y: number];
const middle: Point = [51, 48];
/** The four tears, each from the edge of the sheet to the middle. */
const up: Point[] = [[48, 0], [46, 9], [50, 17], [47, 27], [52, 37], middle];
const right: Point[] = [[100, 53], [90, 50], [81, 55], [70, 50], [60, 53], middle];
const down: Point[] = [[53, 100], [50, 90], [54, 81], [49, 70], [52, 59], middle];
const left: Point[] = [[0, 45], [11, 49], [20, 44], [31, 50], [42, 46], middle];
const back = (tear: Point[]) => [...tear].reverse().slice(1);
export const pieces: Point[][] = [
	[[0, 0], ...up, ...back(left)],
	[[100, 0], ...right, ...back(up)],
	[[0, 100], ...left, ...back(down)],
	[[100, 100], ...down, ...back(right)]
];
export const outline = (piece: Point[]) => `polygon(${piece.map(([x, y]) => `${x}% ${y}%`).join(',')})`;
/** What each piece turns about. */
export const centres: Point[] = [[24, 23], [75, 25], [25, 73], [76, 76]];

export type Lying = { x: number; y: number; turn: number };
/** How they fall on the table: how far from where they belong, and turned by how much. */
export const strewn: Lying[] = [{ x: 58, y: 62, turn: 90 }, { x: -64, y: 10, turn: 180 }, { x: 30, y: -58, turn: 270 }, { x: -20, y: -12, turn: 180 }];
/** Near enough, and the right way up. */
export const fits = ({ x, y, turn }: Lying) => Math.abs(x) <= 7 && Math.abs(y) <= 9 && turn % 360 === 0;
