// Somebody in the stars. The film shows them, the telescope finds them, and the organ plays
// them: nine stars, joined in this order and back to the first. In percent of a square.
export const figure: [x: number, y: number][] = [
	[5, 63], [27, 43], [55, 40], [76, 13], [94, 21], [71, 54], [69, 86], [48, 63], [31, 88]
];
/** Stars that belong to nobody. */
export const strangers: [x: number, y: number][] = [[14, 12], [38, 14], [58, 4], [8, 90], [90, 70], [96, 46], [50, 98], [16, 32], [84, 96]];
export const outline = `M${figure.map((at) => at.join(' ')).join('L')}Z`;
