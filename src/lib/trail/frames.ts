// mountZaur owns a full-window canvas. These are its original frames as SVG paths, so he
// can stand on the trail, on a television and on a cinema screen.
import {
	SPRITE_FRAMES,
	SPRITE_GRID_H,
	SPRITE_GRID_W,
	pixelColor,
	type FrameId
} from '../../../node_modules/@nomideusz/zaur-world/dist/sprite-frames.js';

function frame(id: FrameId) {
	const paths: Record<string, string> = {};
	SPRITE_FRAMES[id].forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const color = pixelColor(id, x, y);
			if (color) paths[color] = (paths[color] ?? '') + `M${x} ${y}h1v1h-1z`;
		}
	});
	return Object.entries(paths);
}

export type Pose = ReturnType<typeof frame>;
export const grid = `0 0 ${SPRITE_GRID_W} ${SPRITE_GRID_H}`;
export const poses = {
	idle: frame('idle'),
	blink: frame('blink'),
	look_up: frame('look_up'),
	surprise: frame('surprise'),
	sit: frame('sit'),
	sleep: frame('sleep')
};
/** Standing, then the two steps. */
export const walk = [poses.idle, frame('walk_a'), frame('walk_b')];
export type Rest = 'sit' | 'sleep' | 'look_up';
