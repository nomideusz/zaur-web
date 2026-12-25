// What the wireless in the house can hear: the eight stops, in the order they stand on the
// path, each by a small drawing on its glass. And one that is on no glass at all.
import * as sound from './sound.svelte';

export const stations: { id: string; mark: string; play: () => void }[] = [
	{ id: 'szkolyjogi', mark: 'M3 11h18a9 9 0 0 1-18 0ZM8 21h8M17 8l4-5', play: () => sound.bowl() },
	{ id: 'fixtar', mark: 'M4 4h10c3 0 5 2 6 5l-6-1H4zM8 8h4v14H8z', play: () => sound.knock(3) },
	{ id: 'zaur', mark: 'M2 5h20v14H2zM2 5l10 8 10-8', play: () => sound.slide() },
	{ id: 'jobs', mark: 'M12 2v20M12 4h7l3 3-3 3h-7M12 12H5l-3 3 3 3h7', play: () => sound.creak() },
	{ id: 'kompi', mark: 'M3 8h18v13H3zM8 2l4 6 4-6M17 12v5', play: () => sound.hiss(0.7) },
	{ id: 'kruk', mark: 'M1 9l6-2c1-4 8-5 10 0 1 4 1 6 6 11l-7-2c-5 3-11 0-10-7M10 17v5M14 17v5M10 7.6h.1', play: () => sound.caw() },
	{ id: 'kino', mark: 'M12 2a10 10 0 1 0 .1 0ZM12 5.6a2 2 0 1 0 .1 0ZM12 14.4a2 2 0 1 0 .1 0ZM7.6 10a2 2 0 1 0 .1 0ZM16.4 10a2 2 0 1 0 .1 0Z', play: () => sound.reel() },
	{ id: 'festivals', mark: 'M12 6 2 21h20zM12 6V1l5 2-5 2M12 13l-3 8M12 13l3 8', play: () => sound.tune(3) }
];
export const heart = 'M12 21C-4 10 6-1 12 7c6-8 16 3 0 14Z';
/** Between the raven and the film. */
export const hidden = 5.5;
