import type { Item } from './quest';

const all = import.meta.glob('./items/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
/** A picture of what can be carried, drawn from film/objects.ts; `front` turns on its own axle. */
export const image = (item: Item, front = false) => all[`./items/${item}${front ? '-front' : ''}.webp`]!;
