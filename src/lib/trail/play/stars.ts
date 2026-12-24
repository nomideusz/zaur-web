import { figure } from './figure.ts';

/** From star to star round the figure, either way and from wherever somebody begins. `undefined` is a wrong turn. */
export function join(path: readonly number[], star: number): number[] | undefined {
	const last = path.at(-1);
	if (last === undefined) return [star];
	const beside = (Math.abs(last - star) + figure.length) % figure.length;
	if (path.includes(star) || (beside !== 1 && beside !== figure.length - 1)) return;
	return [...path, star];
}
export const joined = (path: readonly number[]) => path.length === figure.length;
