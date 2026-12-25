<script lang="ts">
	// One walk through every stop. The page scrolls as any page does, one screen to a
	// stop, so the wheel, hash links and the back button all work; the camera follows
	// the scroll, and Zaur follows the path. Between two stops somebody always comes along
	// (meetings.ts), and there is weather (air.ts). Without motion (or script) the same
	// stops stand one under another.
	import { onMount, untrack, type Snippet } from 'svelte';
	import { on } from 'svelte/events';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { Work } from '#lib/catalog';
	import { t } from '#lib/i18n';
	import { bench, doors, flag, front, house, lamplight, suitcase, warm } from './rooms';
	import lantern from './props/lantern.webp';
	import { Journal } from './play/journal.svelte';
	import { lamps, stopOf } from './play/quest';
	import House from './House.svelte';
	import { tune } from './play/sound.svelte';
	import Room from './Room.svelte';
	import Icon from '#lib/site/Icon.svelte';
	import { createAir } from './air';
	import type { Film, Spot } from './film/film';
	import { meetings, mood, type View } from './meetings';
	import ravenArt from './props/raven.webp';
	import { here } from './here.svelte';
	import { behindMenu } from './menu';
	import Place from './Place.svelte';
	import { nights } from './nights';
	import { pathAt, type Scene } from './scenes';
	import { recall, turn, wind } from './wind.svelte';
	import Zaur from './Zaur.svelte';

	type Stop = { id: string; scene: Scene; work?: Work };
	let { stops, copy }: { stops: Stop[]; copy: Snippet<[number, boolean]> } = $props();

	let journey: HTMLDivElement;
	let breeze: HTMLButtonElement;
	let stage: HTMLDivElement;
	let zaur: HTMLDivElement;
	let veil: HTMLDivElement;
	let gate: HTMLDivElement;
	let sky: HTMLCanvasElement;
	let animated = $state(false);
	let active = $state(0);
	/** The one or two scenes in view. */
	let seen = $state({ west: 0, east: 0 });
	let step = $state(0);
	let left = $state(false);
	/** Night comes in from the right: the menu there turns light before the name on the left. */
	// Until the camera looks, the bar goes by the first scene.
	let dark = $state<{ west?: boolean; east?: boolean }>({});
	/** Scenes whose picture has been asked for: those he has been near, or is on his way to. */
	// svelte-ignore state_referenced_locally (the itinerary never changes)
	const wanted = $state(stops.map((_, i) => i === 0));
	/** The same for whoever comes along after each stop. */
	const coming = $state(meetings.map(() => false));
	/** What Zaur makes of whoever is passing. */
	let feeling = $state<ReturnType<typeof mood>>();
	/** The raven has left its post, or is not on it yet. */
	let flown = $state(false);
	/** Lightning, counted: each stroke is a new flash. */
	let strokes = $state(0);
	/** The film's own frame is round the picture, at both ends of the walk. */
	let framed = $state(true);
	let knocked = $state(false);
	let covered = $state(false);
	/** The walk as a film, once the graphics card draws it and no longer the page. */
	let film = $state.raw<Film>();
	let screen: HTMLCanvasElement;
	let mounted = $state(false);

	const journal = new Journal();
	/** The room somebody is in, and the stop they went in by: some rooms lie behind others. */
	const room = $derived(page.state.room && journal.open(page.state.room) ? page.state.room : undefined);
	const visiting = $derived(room ? stops.find((stop) => stop.id === stopOf(room)) : undefined);
	let before = $state.raw<string>();
	let within: string | undefined;
	$effect.pre(() => {
		if (room === within) return;
		before = within;
		within = room;
	});
	$effect(() => journal.keep());
	/** It is dark over the whole walk. It gets dark, and light again, only while somebody looks. */
	let fallen = $state(false);
	$effect.pre(() => {
		if (!covered) fallen = journal.night;
	});
	// svelte-ignore state_referenced_locally (the itinerary never changes)
	const after = stops.map(({ id }) => ({ id, scene: nights[id]! }));
	/** The ten pictures as they are at this hour. */
	const country = $derived((fallen ? after : stops).map(({ scene }) => scene));
	/** How much of each stop's light is lit; at the last one, how many of the others are. */
	const lights = $derived(stops.map(({ id }) => (id === 'contact' ? lamps.filter(journal.lit).length / lamps.length : +journal.lit(id))));
	const seat = $derived(fallen && journal.open('bench'));
	let opener: HTMLButtonElement | undefined;
	$effect(() => {
		if (visiting || !opener) return;
		// Native focus restoration can run after the dialog has left the tree.
		const door = opener;
		// Keep the same door for a later Forward → Back traversal.
		const frame = requestAnimationFrame(() => door.focus({ preventScroll: true }));
		return () => cancelAnimationFrame(frame);
	});
	async function through(door: HTMLButtonElement, id: string) {
		if (visiting) return;
		if (id === 'top') {
			document.getElementById(stops[1].id)?.scrollIntoView({ behavior: 'instant' });
			enter(1);
			return;
		}
		// Editing the hash in the address bar creates a native entry with no
		// route state. Give Back a landing place before pushing the room.
		if (history.state === null) await goto(location.href, { shallow: true, replace: true });
		opener = door;
		journal.front = id === 'stairs';
		door.focus({ preventScroll: true });
		if (wind.on && animated && stage.animate) {
			const box = door.getBoundingClientRect();
			const x = box.left + box.width / 2;
			const y = box.top + box.height / 2;
			const dx = stage.clientWidth / 2 - x;
			const dy = stage.clientHeight / 2 - y;
			// Start at the real subject, even when the phone has cropped the picture.
			stage.animate([
				{ transformOrigin: `${x}px ${y}px`, transform: 'none' },
				{ transformOrigin: `${x}px ${y}px`, transform: `translate(${dx}px,${dy}px) scale(2.65)` }
			], { duration: 630, easing: 'cubic-bezier(.58,.04,.32,1)' });
		}
		await goto(location.href, { shallow: true, state: { room: id } });
	}

	// Knock anywhere on the landscape. Keep the written links and Zaur independent.
	function workshop(pane: HTMLElement) {
		let quiet: ReturnType<typeof setTimeout>;
		const reset = () => {
			clearTimeout(quiet);
			knocked = false;
		};
		const off = on(pane, 'click', (event) => {
			if (!(event.target instanceof Element) || event.target.closest('a, button:not(.door), dialog')) return;
			const door = pane.querySelector<HTMLButtonElement>('.door');
			if (!door) return;
			if (!knocked && event.detail !== 0) {
				warm('fixtar');
				knocked = true;
				quiet = setTimeout(reset, 1000);
				return;
			}
			reset();
			through(door, 'fixtar');
		});
		return () => {
			off();
			reset();
		};
	}

	const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
	const smooth = (n: number) => n * n * (3 - 2 * n);

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)');
		mounted = true;
		journal.recall();
		// Native sheets, search and the rooms all cover the landscape.
		const cover = () => (covered = !!document.querySelector('dialog[open]'));
		const observer = new MutationObserver(cover);
		observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
		// A dynamically mounted dialog may have been detached before it closes.
		observer.observe(journey.parentElement!, { childList: true });
		cover();
		const end = stops.length - 1;
		const parts = [...stage.querySelectorAll<HTMLElement>(':scope > section')].map((section) => ({
			section,
			wipe: section.querySelector<HTMLElement>(':scope > .wipe')!,
			view: section.querySelector<HTMLElement>('.view')!,
			art: section.querySelector<HTMLElement>('.art')!,
			shade: section.querySelector<HTMLElement>('.shade')!,
			pane: section.querySelector<HTMLElement>(':scope > .pane')!,
			walker: section.querySelector<HTMLElement>(':scope > .walker')
		}));
		const crowd = [...stage.querySelectorAll<HTMLElement>(':scope > .meet')];
		const met = meetings.map((all, link) => all.map((who, n) => ({ who, el: crowd[meetings.slice(0, link).flat().length + n], width: 0 })));
		const raven = stops.findIndex(({ scene }) => scene.has === 'raven');
		const air = createAir(sky);
		/** Where the raven is, for the film. */
		let bird: Spot;
		let asked = false;
		/** The camera has moved at least once. */
		let moving = false;
		// The visitor's hand: the raven keeps an eye on it, and the country leans with it.
		let hand = { x: 0, y: 0, at: -1e9 };
		/** Fetched on the way, and shown when it can start without a stumble. Without it the pictures stay. */
		async function develop() {
			if (asked) return;
			asked = true;
			try {
				const { createFilm } = await import('./film/film');
				const made = await createFilm(screen, stops.map(({ scene }) => scene), active);
				if (fallen) await made.night(true, lights, after);
				made.want(active);
				if (moving) made.want(active + 1);
				await made.set();
				if (gone) return made.dispose();
				made.rest.catch(() => (film = undefined));
				// A phone may take the graphics card away. Then the pictures are back.
				screen.addEventListener('webglcontextlost', () => (film = undefined), { once: true });
				film = made;
				// The next words are drawn once, too faint to see, while he still stands here.
				const next = parts[active + 1]?.pane;
				if (next && !moving) {
					next.style.opacity = '0.004';
					setTimeout(() => !moving && (next.style.opacity = ''), 700);
				}
				measure();
				schedule();
			} catch (error) {
				console.warn('The walk stays a row of pictures.', error);
			}
		}
		let gone = false;
		let struck = 0;
		let held = 0;
		let link = -1;

		// The view, and the pictures as they lie in it at rest.
		let vw = 0;
		let vh = 0;
		let unit = 1;
		// The foot of the page comes up over the last picture, which stays where it is:
		// how tall it is, and how much of it is up.
		const page = document.querySelector('footer');
		let tail = 0;
		let over = 0;
		// How far the picture gives way to it: only on a tall screen, where there is sky to spare.
		let give = 0;
		let art = { width: 1, height: 1, left: 0, top: 0 };
		let feather = 0;
		let reach = 0;
		let stand = 0;

		let cam: number | undefined;
		let speed = 0;
		let leap: { from: number; to: number; since: number } | undefined;
		let last = 0;
		let frame = 0;
		let walked = 0;
		let world = 0;
		let settle: ReturnType<typeof setTimeout>;

		// Where the visitor is, in stops and not in pixels: a window of another height has
		// its stops elsewhere. Beyond the last one it goes on in pixels, over the foot of the page.
		type Whereabouts = { stop: number; past: number; unit: number };
		let place: Whereabouts | undefined;
		let laid = { width: 0, animated: false };
		/** The same for every entry of the history: Back brings its old pixels along. */
		const places = new Map<string, Whereabouts>();
		const entry = () => (window as { navigation?: { currentEntry?: { key: string } | null } }).navigation?.currentEntry?.key;
		const goTo = ({ stop, past }: Whereabouts) => scrollBy({ top: journey.getBoundingClientRect().top + stop * unit + past, behavior: 'instant' });
		/** The stop a link leads to, until somebody has got there or gone their own way: a slow page may change its size before. */
		let bound = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate' ? stops.findIndex(({ id }) => id === location.hash.slice(1)) : -1;
		const astray = () => (bound = -1);
		/** The stops lie somewhere else now. Whoever was at one of them still is. */
		function hold() {
			const next = document.getElementById(stops[end].id)!.offsetTop / end;
			const turned = laid.animated !== animated;
			const same = !turned && laid.width === innerWidth;
			laid = { width: innerWidth, animated };
			if (!next || Math.abs(next - unit) < 0.01) return;
			unit = next;
			if (bound >= 0) return goTo({ stop: bound, past: 0, unit });
			// Where the pictures are stacked, a phone's folding address bar changes them too, under the finger.
			if (place && !(same && !animated && matchMedia('(pointer: coarse)').matches)) goTo(turned ? { ...place, stop: Math.round(place.stop) } : place);
		}
		function note(y: number) {
			const stop = clamp(y / unit, 0, end);
			if (Math.abs(stop - bound) < 0.01 && document.readyState === 'complete') astray();
			place = { stop, past: stop === end ? y - end * unit : 0, unit };
			const key = entry();
			if (key) places.set(key, place);
		}
		function returned() {
			const kept = places.get(entry() ?? '');
			// The router puts the old pixels back first.
			if (kept && Math.abs(kept.unit - unit) >= 0.01) requestAnimationFrame(() => goTo(kept));
		}

		function measure() {
			vw = stage.clientWidth;
			vh = stage.clientHeight;
			const pic = parts[0].art;
			art = { width: pic.offsetWidth, height: pic.offsetHeight, left: pic.offsetLeft, top: pic.offsetTop };
			tail = page?.offsetHeight ?? 0;
			journey.style.setProperty('--tail', `${tail}px`);
			hold();
			feather = parts[0].wipe.offsetWidth - vw;
			const tall = vw < innerHeight;
			// How far apart two scenes stand: as far as their mirrored edges still reach behind the seam.
			reach = vw * (tall ? 1 : 0.82);
			while (reach > vw * 0.3 && !covers()) reach -= vw * 0.02;
			stand = vw * (tall ? 0.24 : 0.27);
			give = tall && innerHeight > 740 ? 0.3 : 0;
			if (animated) air.size(vw, vh);
			const wide = vw / innerHeight;
			film?.size(vw, vh, Math.max(vh * 0.16, (veil.offsetHeight / 2.3) * 1.65), wide <= 4 / 3, innerHeight <= 740 && wide >= 4 / 3);
			for (const one of met.flat()) {
				one.width = one.who.wide * art.height;
				one.el.style.width = `${one.width}px`;
			}
		}

		/** Where the soft edge begins, p of the way. It runs a little ahead of the camera. */
		const edgeAt = (p: number) => vw - (1 - (1 - p) ** 1.6) * (vw + feather);
		const covers = () =>
			Array.from({ length: 21 }, (_, i) => i / 20).every((p) => {
				const seam = edgeAt(p);
				const east = art.left + art.width * 1.18 - reach * p;
				const west = art.left - art.width * 0.34 + reach * (1 - p);
				return east >= Math.min(vw, seam + feather * 0.8) && (seam > vw || west <= Math.max(0, seam + feather * 0.1));
			});

		const foot = (i: number, at: number, x = 0, y = 0) => art.top + y + pathAt(country[i], (at - art.left - x) / art.width) * art.height;

		/** Scene a on the left, scene b on the right, and the camera p of the way between them. */
		function show(a: number, b: number, p: number) {
			const both = a !== b && p > 0;
			const mid = (vw / 2 - art.left) / art.width;
			const half = reach / 2 / art.width;
			const rise = both ? (pathAt(country[b], mid - half) - pathAt(country[a], mid + half)) * art.height : 0;
			const seam = edgeAt(p);
			// The path climbs: the country left behind sinks, and the next one meets it at the seam.
			const sink = rise * 0.85 * smooth(Math.min(1, p * 2));
			const lift = -rise * 0.3 * (1 - p);
			seen.west = a;
			seen.east = both ? b : a;
			const nightA = !!country[a].night;
			const nightB = !!country[b].night;
			// The lighter of two scenes darkens towards the night beside it.
			const dusk = both && nightA !== nightB ? (nightA ? 1 - p : Math.min(1, p * 1.5)) : 0;
			parts.forEach(({ section, wipe, view, art: pic, shade, pane }, i) => {
				const ahead = i === b && both;
				if (i !== a && !ahead) return;
				const x = ahead ? reach * (1 - p) : -reach * p;
				const y = (ahead ? lift : sink) - over * give;
				const edge = ahead ? seam : -feather;
				section.style.zIndex = ahead ? '2' : '1';
				wipe.style.transform = `translate3d(${edge}px,0,0)`;
				view.style.transform = `translate3d(${-edge}px,0,0)`;
				pic.style.transform = `translate3d(${x}px,${y}px,0)`;
				shade.style.opacity = String(country[i].night ? 0 : dusk);
				pane.style.transform = `translate3d(${x}px,0,0)`;
				pane.style.setProperty('--shift', `${y}px`);
				// The words leave with their picture, and the next ones are there as soon as they stand on theirs.
				pane.style.opacity = String(ahead ? clamp((p - 0.5) / 0.26) : clamp(1 - (p - 0.1) / 0.3));
			});
			const ground = (at: number) => {
				const cover = both ? smooth(clamp((at - seam) / feather)) : 0;
				return foot(a, at, -reach * p, sink) * (1 - cover) + (both ? foot(b, at, reach * (1 - p), lift) * cover : 0);
			};
			const at = stand + (both ? vw * 0.28 * p * (1 - p) : 0);
			// At the very end he steps up onto the foot of the page.
			zaur.style.transform = `translate3d(${at}px,${Math.min(ground(at) - over * give, vh - over - 1)}px,0)`;
			breeze.style.transform = `translate3d(0,${-over}px,0)`;
			active = both && p > 0.5 ? b : a;
			meet(both && b === a + 1 ? a : -1, {
				p,
				vw,
				vh,
				tall: art.height,
				ground,
				behind: (u, v) => [art.left - reach * p + u * art.width, art.top + sink + v * art.height],
				ahead: (u, v) => [art.left + reach * (1 - p) + u * art.width, art.top + lift + v * art.height]
			});
			flown = !(both ? (b === raven && b === a + 1 && p > 0.9) || (a === raven && p < 0.04) : a === raven);
			if (film) {
				const up = over * give;
				film.aim(
					{ ...art, west: a, east: both ? b : a, x: [-reach * p, reach * (1 - p)], y: [sink - up, lift - up], p: both ? p : 0, edge: seam, feather, dusk, at: active },
					fallen ? 'gone' : (bird ?? (flown ? 'gone' : undefined))
				);
				watch(at, ground(at));
				film.draw(performance.now(), wind.on);
			}
			// The frame opens as he sets off, and closes on the last picture.
			const open = smooth(clamp(Math.min(a === 0 ? p / 0.4 : 1, a === end ? 0 : 1, b === end && both ? (1 - p) / 0.4 : 1)));
			gate.style.transform = `scale(${1 + open * 0.1})`;
			gate.style.visibility = open === 1 ? 'hidden' : '';
			framed = open < 0.5;
			weather = a + (both ? (b - a) * p : 0);
			if (!wind.on) air.draw(weather, 0);
			const menu = behindMenu(country[a], country[both ? b : a], dusk, (at) => smooth(clamp((at * vw - seam) / feather)));
			dark.west = menu.west.night;
			dark.east = menu.east.night;
			veil.style.setProperty('--west', menu.west.veil);
			veil.style.setProperty('--east', menu.east.veil);
			// The first movement gives the next picture a head start, even in the
			// still portion of the scroll. An untouched opening needs only the valley.
			if (a || cam || leap) {
				for (const i of [a, b, active - 1, active + 1]) if (wanted[i] === false) wanted[i] = true;
				for (const i of [active - 1, active]) if (coming[i] === false) coming[i] = true;
				moving = true;
				develop();
				for (const i of [active, a, b, active + 1, active - 1, active + 2]) film?.want(i);
			}
			return (a + (both ? p : 0)) * reach;
		}

		/** What the raven sees: a hand that moved just now, or else Zaur. */
		let zaurAt = { x: 0, y: 0 };
		function watch(x = zaurAt.x, y = zaurAt.y) {
			zaurAt = { x, y };
			const near = performance.now() - hand.at < 6000;
			film?.look(near ? hand : { x, y: y - 40 }, near ? { x: (hand.x / vw) * 2 - 1, y: (hand.y / vh) * 2 - 1 } : { x: 0, y: 0 });
		}

		/** Everybody on this stretch of the path takes their place; those of the last one go. */
		function meet(now: number, view: View) {
			if (now !== link) for (const { el } of met[link] ?? []) el.style.visibility = 'hidden';
			const before = now === link ? held : 0;
			link = now;
			held = view.p;
			feeling = mood(now, view.p, fallen);
			bird = undefined;
			for (const { who, el, width } of met[now] ?? []) {
				const spot = who.hour === 'both' || (who.hour === 'night') === fallen ? who.at(view, width) : undefined;
				if (film && who.art === ravenArt) {
					bird = spot && { x: spot.x, y: spot.y, turn: spot.turn ?? 0, size: width * (spot.size ?? 1) };
					el.style.visibility = 'hidden';
					continue;
				}
				el.style.visibility = spot ? 'visible' : 'hidden';
				if (!spot) continue;
				const top = spot.y - width * who.ratio * (who.by === 'feet' ? 1 : 0.5);
				el.style.transform = `translate3d(${spot.x - width / 2}px,${top}px,0) rotate(${spot.turn ?? 0}deg) scale(${(spot.size ?? 1) * (who.turned ? -1 : 1)},${spot.size ?? 1})`;
				el.style.opacity = String(spot.fade ?? 1);
			}
			// Halfway through the rain: once each way through, and never twice in a hurry.
			if (now === 2 && before < 0.47 && view.p >= 0.47 && wind.on && !fallen && performance.now() - struck > 4000) {
				struck = performance.now();
				strokes++;
			}
		}
		function walk(to: number) {
			const moved = to - world;
			world = to;
			if (Math.abs(moved) < 0.2) return;
			left = moved < 0;
			walked += Math.min(60, Math.abs(moved));
			step = 1 + (Math.floor(walked / 34) % 2);
			clearTimeout(settle);
			settle = setTimeout(() => (step = 0), 130);
		}

		function tick(now: number) {
			frame = 0;
			hold();
			const box = journey.getBoundingClientRect();
			const y = -box.top;
			note(y);
			const target = clamp(y / unit, 0, end);
			over = animated ? clamp(tail - (box.bottom - vh), 0, tail) : 0;
			if (!animated) {
				active = Math.round(clamp((y + unit * 0.4) / unit, 0, end));
				dark.west = dark.east = !!country[active].night;
				return;
			}
			const dt = clamp((now - last) / 1000, 0.001, 0.05);
			last = now;
			if (cam === undefined) {
				cam = target;
				speed = 0;
				// He may stand somewhere else now, without having walked there: no words stay behind.
				for (const { pane } of parts) pane.style.opacity = '';
			}
			const from = Math.round(cam);
			// A link to a far stop: he walks straight there, and not past everything between.
			if (!leap && Math.abs(target - cam) > 1.25 && Math.abs(cam - from) < 0.12) leap = { from, to: Math.round(target), since: now };
			if (leap) {
				const t = clamp((now - leap.since) / 1500);
				const back = leap.to < leap.from;
				const p = smooth(t);
				const before = world;
				if (back) show(leap.to, leap.from, 1 - p);
				else show(leap.from, leap.to, p);
				walk(before + (back ? -1 : 1) * reach * 0.02 * (t < 1 ? 1 : 0));
				if (t === 1) {
					cam = leap.to;
					speed = 0;
					leap = undefined;
					world = show(cam, cam, 0);
				}
			} else {
				// A critically damped follow: close behind a wheel, and a stroll after Page Down.
				const pace = Math.max(1.25, Math.abs(target - cam) * 2.5);
				const omega = 2 / 0.13;
				const k = 1 / (1 + omega * dt + 0.48 * (omega * dt) ** 2 + 0.235 * (omega * dt) ** 3);
				const gap = clamp(cam - target, -pace * 0.13, pace * 0.13);
				const pull = (speed + omega * gap) * dt;
				speed = (speed - omega * pull) * k;
				cam = cam - gap + (gap + pull) * k;
				if (Math.abs(target - cam) < 0.0004) {
					cam = target;
					speed = 0;
				}
				const a = Math.min(end, Math.floor(cam));
				// He stops a moment at every place before the path moves on.
				walk(show(a, Math.min(end, a + 1), smooth(clamp((cam - a - 0.14) / 0.72))));
			}
			if (leap || cam !== target) schedule();
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(tick);
		}
		/** A canvas of another size is an empty one: it is drawn again before anybody sees it. */
		function redraw() {
			cancelAnimationFrame(frame);
			tick(performance.now());
			if (animated) air.draw(weather, 0);
		}
		recall();
		// The wind blows on while he stands: thirty times a second is all it takes.
		let weather = 0;
		let blown = 0;
		let gust = 0;
		function blow(now: number) {
			gust = requestAnimationFrame(blow);
			if (now - blown < 30) return;
			if (cam !== undefined) air.draw(weather, Math.min(0.06, (now - blown) / 1000));
			blown = now;
		}
		$effect(() => {
			if (!animated || covered || !wind.on) return;
			blown = performance.now();
			gust = requestAnimationFrame(blow);
			return () => cancelAnimationFrame(gust);
		});
		// The country lives on while the camera rests: the raven at full speed, and the grass at half.
		$effect(() => {
			if (!animated || covered || !film || !wind.on) return;
			const full = seen.west === raven || seen.east === raven;
			let odd = false;
			let turning = requestAnimationFrame(function live(now) {
				turning = requestAnimationFrame(live);
				odd = !odd;
				// The walk draws it too, and once for each frame is enough.
				if (frame || (odd && !full)) return;
				watch();
				film?.draw(now, true, full);
			});
			return () => cancelAnimationFrame(turning);
		});
		$effect(() => void film?.knock(knocked));
		$effect(() => {
			air.night(fallen);
			const walking = film;
			// Whatever is in view is fetched for the new hour, and only then does it change.
			walking?.night(fallen, lights, after).then(() => {
				walking.want(active);
				schedule();
			}).catch(() => (film = undefined));
			untrack(schedule);
		});
		$effect(() => void film?.lanterns(journal.lanterns));
		$effect(() => void film?.answer(journal.did('post')));
		const reachOut = (event: PointerEvent) => {
			if (event.pointerType !== 'touch') hand = { x: event.clientX, y: event.clientY, at: performance.now() };
		};
		stage.addEventListener('pointermove', reachOut, { passive: true });
		function configure() {
			animated = motion.matches;
			cam = undefined;
			leap = undefined;
			// The class that lays the stage out lands with the state.
			requestAnimationFrame(() => {
				// Only what the camera wrote: the pictures themselves hang on the same attribute.
				for (const { wipe, view, art, pane } of parts) {
					for (const el of [wipe, view, art, pane]) el.style.transform = el.style.opacity = '';
				}
				breeze.style.transform = '';
				for (const { pane } of parts) pane.style.removeProperty('--shift');
				measure();
				if (!animated) flown = false;
				if (!animated) parts.forEach(({ walker }, i) => walker && (walker.style.top = `${foot(i, stand)}px`));
				last = performance.now();
				schedule();
			});
		}
		configure();
		// The film gets ready while the title is being read. Whoever counts their data waits for the first step.
		const early = () => ('requestIdleCallback' in window ? requestIdleCallback(() => animated && !gone && develop(), { timeout: 1500 }) : setTimeout(() => animated && !gone && develop(), 600));
		if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) {
			if (document.readyState === 'complete') early();
			else addEventListener('load', early, { once: true });
		}
		// A link may have led to a stop before there was anybody to listen for it.
		const landed = stops.findIndex(({ id }) => id === document.activeElement?.id);
		if (landed >= 0) enter(landed);

		const resize = new ResizeObserver(() => {
			const was = { vw, unit };
			measure();
			// A phone's folding address bar moves no stop: he walks on as he was.
			if (animated && (vw !== was.vw || unit !== was.unit)) cam = undefined;
			if (!animated) parts.forEach(({ walker }, i) => walker && (walker.style.top = `${foot(i, stand)}px`));
			redraw();
		});
		resize.observe(stage);
		if (page) resize.observe(page);
		motion.addEventListener('change', configure);
		addEventListener('scroll', schedule, { passive: true });
		addEventListener('popstate', returned);
		const hands = ['wheel', 'pointerdown', 'keydown', 'popstate'];
		for (const one of hands) addEventListener(one, astray, { once: true, passive: true });
		// A page is a screen, and a screen is a stop: the browser's own Page Down stops an
		// eighth short of that, and after a few presses halfway between two places.
		function turnPage(event: KeyboardEvent) {
			const { key, shiftKey, target: on } = event;
			const space = key === ' ';
			if (!(space || ((key === 'PageDown' || key === 'PageUp') && !shiftKey))) return;
			if (!animated || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
			if (!(on instanceof Element) || on.closest('select, input, textarea, [popover]') || (space && on.closest('button')) || document.querySelector('dialog[open]')) return;
			const at = -journey.getBoundingClientRect().top / unit;
			const to = key === 'PageUp' || (space && shiftKey) ? Math.ceil(at - 0.02) - 1 : Math.floor(at + 0.02) + 1;
			// Beyond the last stop there is only the foot of the page.
			if (to < 0 || to > end) return;
			event.preventDefault();
			scrollBy({ top: (to - at) * unit, behavior: 'instant' });
		}
		addEventListener('keydown', turnPage);
		return () => {
			gone = true;
			film?.dispose();
			stage?.removeEventListener('pointermove', reachOut);
			removeEventListener('scroll', schedule);
			removeEventListener('popstate', returned);
			for (const one of hands) removeEventListener(one, astray);
			removeEventListener('keydown', turnPage);
			motion.removeEventListener('change', configure);
			resize.disconnect();
			observer.disconnect();
			cancelAnimationFrame(frame);
			clearTimeout(settle);
		};
	});

	$effect(() => {
		here.stop = active ? stops[active].id : '';
		// In Firefox the link is there before he is, and words out of sight take no focus.
		if (document.activeElement?.id === stops[active].id) enter(active);
		return () => (here.stop = '');
	});

	/** Whoever follows a link to a stop goes on from there, with Tab too: the words are the place. */
	function enter(i: number) {
		document.getElementById(`name-${stops[i].id}`)?.focus({ preventScroll: true });
	}
	/** Tab reaches the links of every stop, and he walks to the one that has the focus. */
	function arrive(i: number, event: FocusEvent) {
		if (!animated || i === active || (event.target as Element).closest('dialog')) return;
		document.getElementById(stops[i].id)?.scrollIntoView({ behavior: 'instant' });
	}
</script>

<svelte:head>
	<!-- The browser's own bar takes the colour of the sky he is under. -->
	<meta name="theme-color" content={framed ? '#d9402a' : country[active].sky} />
</svelte:head>

<div class={['journey', { animated, covered, filmed: film && animated }]} bind:this={journey} style:--count={stops.length} data-night={(dark.west ?? country[0].night) || undefined} data-night-east={(dark.east ?? country[0].night) || undefined} data-late={country[active].late}>
	{#each stops as stop, i (stop.id)}
		<div class="landmark" id={stop.id} tabindex="-1" style:--stop={i} onfocus={() => enter(i)}></div>
	{/each}
	<div class="stage" bind:this={stage}>
		<!-- First, so whoever needs it still does not have to go through ten stops to it. -->
		<button class="wind" type="button" bind:this={breeze} hidden={!animated} aria-label={t(wind.on ? 'trail.still' : 'trail.blow')} title={t(wind.on ? 'trail.still' : 'trail.blow')} onclick={turn}>
			<Icon name={wind.on ? 'pause' : 'play'} />
		</button>
		<canvas class="film" bind:this={screen} hidden={!film || !animated} aria-hidden="true"></canvas>
		{#each stops as { id, scene: day }, i (id)}
			{const scene = $derived(country[i])}
			<section
				class={{ on: i === seen.west || i === seen.east, incoming: i === seen.east && i !== seen.west, night: scene.night, late: scene.late, current: active === i }}
				style:--sky={scene.sky}
				style:--foot={scene.road[1]}
				aria-labelledby="name-{id}"
				onfocusin={(e) => arrive(i, e)}
			>
				<div class="wipe">
					<div class="view">
						<div class="art" style:background-image="url({scene.tiny})" style:--art="url({scene.art})" style:--small={scene.small && `url(${scene.small})`}>
							{#if (wanted[i] && !film) || !animated}
								<picture>
									{#if scene.small}
										<source media="(max-width: 760px) and (orientation: portrait)" srcset={scene.small} />
									{:else if !mounted}
										<source media="(scripting: none)" srcset={scene.art} />
									{/if}
									<img src={wanted[i] || mounted ? scene.art : scene.tiny} alt="" width="1672" height="941" fetchpriority={i ? 'low' : 'high'} loading={i ? 'lazy' : 'eager'} />
								</picture>
								{#each ['west', 'east', 'above', 'below', 'corner'] as side (side)}
									<i class={side}></i>
								{/each}
								{#if id === 'contact' && journal.lanterns && !fallen}
									<div class={['returning', { drifting: animated && i === active && wind.on && !covered }]}>
										{#each Array(journal.lanterns) as _, n (n)}
											<img src={lantern} alt="" style:left="{57 + n * 11 % 31}%" style:top="{18 + n * 17 % 26}%"
												style:width="{1.3 + n % 4 * .37}%" style:animation-delay="{-n * 1.8}s" />
										{/each}
									</div>
								{/if}
								{#if id === 'zaur' && journal.did('post')}<House night={fallen} />{/if}
								{#if fallen && journal.lit(id) && lamplight[id]}
									<b class="lamplight" style:left="{lamplight[id][0]}%" style:top="{lamplight[id][1]}%" style:width="{lamplight[id][2] * 1.7}%" style:height="{lamplight[id][3] * 1.9}%"></b>
								{/if}
								{#if scene.has}
									<Place has={scene.has} here={!animated || active === i} seen={animated && !covered && (i === seen.west || i === seen.east)} flown={animated && flown} {knocked} />
								{/if}
							{/if}
						</div>
						<div class="shade"></div>
					</div>
				</div>
				<div class={['pane', { workshop: day.has === 'lamp' }]} {@attach day.has === 'lamp' && (!animated || i === active) ? workshop : undefined}>
					{const spot = $derived(id === 'top' ? flag : doors[id] ?? (id !== 'contact' ? undefined : seat ? bench : journal.found.length ? suitcase : undefined))}
					{const inside = $derived(id === 'contact' && seat ? 'bench' : id)}
					{@render copy(i, fallen)}
					{#if mounted && spot}
						<div class="map">
							{#if id === 'zaur'}
								<button
									type="button"
									class={['door', 'front', { glint: wind.on && animated && active === i && !covered }]}
									aria-label={t('door.front')}
									aria-haspopup="dialog"
									style:left="{front[0]}%"
									style:top="{front[1]}%"
									style:width="{front[2]}%"
									style:height="{front[3]}%"
									onpointerenter={() => warm('stairs')}
									onfocus={() => warm('stairs')}
									onclick={(e) => through(e.currentTarget, 'stairs')}
								>
									<span
										style:left="{((house[0] - house[2] / 2 - front[0] + front[2] / 2) / front[2]) * 100}%"
										style:top="{((house[1] - house[3] / 2 - front[1] + front[3] / 2) / front[3]) * 100}%"
										style:width="{(house[2] / front[2]) * 100}%"
										style:height="{(house[3] / front[3]) * 100}%"
									></span>
								</button>
							{/if}
							<button
								type="button"
								class={['door', { start: id === 'top', glint: id !== 'top' && wind.on && animated && active === i && !covered }]}
								aria-label={t(id === 'zaur' && journal.can('post') ? 'object.post' : 'door.' + inside)}
								aria-haspopup={id === 'top' ? undefined : 'dialog'}
								style:left="{spot[0]}%"
								style:top="{spot[1]}%"
								style:width="{spot[2]}%"
								style:height="{spot[3]}%"
								onpointerenter={() => {
									if (id !== 'top') warm(inside);
									if (id === 'kruk') film?.call();
								}}
								onfocus={() => id !== 'top' && warm(inside)}
								onclick={(e) => {
									// Whoever has the letter with them posts it before they look inside.
									if (id === 'zaur' && journal.do('post')) return tune(9);
									if (id !== 'fixtar') through(e.currentTarget, inside);
								}}
							></button>
						</div>
					{/if}
				</div>
				{#if !animated}
					<div class="walker"><Zaur rest={scene.rest} mood={knocked && day.has === 'lamp' ? 'surprise' : undefined} /></div>
				{/if}
			</section>
		{/each}
		{#each meetings as all, i (i)}
			{#each all as who (who)}
				<img class={['meet', { front: who.front }]} src={animated && coming[i] && (who.hour === 'both' || (who.hour === 'night') === fallen) ? ((fallen && who.late) || who.art) : undefined} alt="" hidden={!animated} />
			{/each}
		{/each}
		<canvas class="air" bind:this={sky} hidden={!animated} aria-hidden="true"></canvas>
		{#key strokes}
			{#if strokes}<div class="bolt"></div>{/if}
		{/key}
		<div class="veil" bind:this={veil} hidden={!animated}></div>
		<div class="walker lead" bind:this={zaur} hidden={!animated}>
			{#key active}
				<Zaur {step} facingLeft={left} rest={country[active].rest} mood={knocked ? 'surprise' : feeling} />
			{/key}
		</div>
		<div class="gate" bind:this={gate} hidden={!animated}></div>
	</div>
</div>

{#if mounted && visiting && room}
	{#key room}
		<Room id={room} from={before} work={room === visiting.id ? visiting.work : undefined} {journal} moving={animated && wind.on} />
	{/key}
{/if}

<style>
	.journey {
		--height: max(100dvh, 34rem);
		/* The scroll from stop to stop keeps its length while a phone's address bar folds. */
		--unit: max(100svh, 34rem);
		--ah: max(var(--height) * 1.06, 46vw);
		--aw: calc(var(--ah) * 1.7769);
		--size: clamp(72px, 10svh, 118px);
		--feather: 34vw;
		--rim: clamp(9px, 1.1vw, 20px);
		position: relative;
		color: var(--forest);
	}
	.landmark {
		position: absolute;
		top: calc(var(--stop) * var(--height));
		width: 1px;
		height: 1px;
		pointer-events: none;
		outline: none;
		scroll-margin: 0;
	}
	.stage,
	section {
		position: relative;
	}
	/* A double click on empty scenery otherwise selects the nearest word. */
	.stage {
		-webkit-user-select: none;
		user-select: none;
	}
	.stage :global(dialog) {
		-webkit-user-select: text;
		user-select: text;
	}
	.workshop {
		touch-action: manipulation;
	}
	section {
		height: var(--height);
		overflow: clip;
	}
	.night {
		color: var(--cream);
	}
	.wipe,
	.view,
	.pane {
		position: absolute;
		inset: 0;
	}
	.wipe {
		overflow: clip;
	}
	.view {
		background: var(--sky);
		isolation: isolate;
	}
	.art,
	.map {
		position: absolute;
		width: var(--aw);
		height: var(--ah);
		/* The place stands at the same point of the screen whatever is cropped. */
		left: max(100% - var(--aw), min(0px, 79% - 0.77 * var(--aw)));
		bottom: calc(var(--height) * -0.012);
		background-size: 100% 100%;
	}
	/* The walk in one canvas instead of ten layers a scene. The pictures wait for whoever cannot have it. */
	.film {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.film[hidden],
	.filmed section:not(:first-of-type) .wipe {
		display: none;
	}
	/* Out of sight, but still laid out: `measure` reads from it how large the pictures are. */
	.filmed section:first-of-type .wipe {
		visibility: hidden;
	}
	.map {
		pointer-events: none;
		translate: 0 var(--shift, 0px);
	}
	.door {
		position: absolute;
		min-width: 44px;
		min-height: 44px;
		translate: -50% -50%;
		border: 0;
		border-radius: 12%;
		padding: 0;
		background: transparent;
		cursor: zoom-in;
		touch-action: manipulation;
	}
	.journey:not(.animated) .door,
	.current .door {
		pointer-events: auto;
	}
	/* The walls of the house, for whoever does not aim at its door. */
	.front span {
		position: absolute;
	}
	.front.glint::after {
		animation-delay: 3.6s;
	}
	.door.start {
		cursor: pointer;
	}
	:global(body:has(.room[open]) header.home),
	.journey:has(+ :global(.room[open])) :is(.wind, .air, .lead) {
		opacity: 0;
	}
	.door::before,
	.door::after {
		content: '';
		position: absolute;
		inset: 0;
		opacity: 0;
		background: radial-gradient(closest-side, #ffd48375, transparent);
		transition: opacity 240ms;
	}
	.door::after {
		inset: 50% auto auto 50%;
		translate: -50% -50%;
		width: clamp(24px, 3.2vw, 56px);
		aspect-ratio: 1;
		background:
			radial-gradient(closest-side, #fffdec 5%, #ffcd73a0 22%, transparent 90%),
			radial-gradient(closest-side at center, #fffcea, transparent) center / 100% 5% no-repeat,
			radial-gradient(closest-side at center, #fffcea, transparent) center / 5% 85% no-repeat;
	}
	.glint::after {
		animation: glint 5s 1.4s ease-in-out infinite;
	}
	@keyframes glint {
		0%, 22%, 100% { opacity: 0; scale: 0.6; }
		8% { opacity: 1; scale: 1; }
	}
	.door:is(:hover, :focus-visible)::before,
	.door:is(:hover, :focus-visible)::after {
		animation: none;
		opacity: 1;
	}
	.door:focus-visible {
		outline: 2px solid var(--cream);
		box-shadow: 0 0 0 5px var(--forest);
	}
	.art img {
		display: block;
		width: 100%;
		height: 100%;
	}
	.returning {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.returning img {
		position: absolute;
		height: auto;
	}
	.drifting img {
		animation: drift 6s ease-in-out alternate infinite;
	}
	@keyframes drift {
		from { transform: translate(-15%, 50%) rotate(-7deg); }
		to { transform: translate(45%, -55%) rotate(5deg); }
	}
	/* The picture mirrored past its edges, for the moments the camera looks there. */
	i {
		position: absolute;
		background-image: var(--art);
		background-size: var(--aw) var(--ah);
	}
	@media (max-width: 760px) and (orientation: portrait) {
		i {
			background-image: var(--small, var(--art));
		}
	}
	/* The page arrives with all ten scenes stacked, and backgrounds are never lazy. Where
	   the walk is about to start, only the first scene may fetch its picture yet. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 540px) {
		.journey:not(.animated) section:not(:first-of-type) i {
			background-image: none;
		}
	}
	.west,
	.east {
		top: 0;
		height: 100%;
		scale: -1 1;
	}
	.west {
		right: calc(100% - 1px);
		width: 34%;
	}
	.east {
		left: calc(100% - 1px);
		width: 18%;
		background-position: right;
	}
	.above,
	.below {
		left: 0;
		width: 100%;
		height: 14%;
		scale: 1 -1;
	}
	.above {
		bottom: calc(100% - 1px);
	}
	.below {
		top: calc(100% - 1px);
		background-position: bottom;
	}
	.corner {
		right: calc(100% - 1px);
		top: calc(100% - 1px);
		width: 34%;
		height: 14%;
		scale: -1 -1;
		background-position: left bottom;
	}
	/* Keep the sky clear behind the menu. */
	.view::after,
	.shade {
		content: '';
		position: absolute;
		inset: 0;
	}
	.view::after {
		background: linear-gradient(var(--sky) 0%, transparent max(16%, 1.65 * var(--bar)));
	}
	.shade {
		z-index: 1;
		opacity: 0;
		background: #b0634f;
		mix-blend-mode: multiply;
	}
	/* Between a day and a night the sky passes a grey no menu reads well on: for that
	   moment a little of the one or the other sky stands behind the bar. */
	.veil {
		position: absolute;
		inset: 0 0 auto;
		z-index: 3;
		height: calc(2.3 * var(--bar));
		background: linear-gradient(90deg, var(--west) 38%, var(--east) 58%);
		mask-image: linear-gradient(black 34%, rgb(0 0 0 / 0.4) 62%, transparent);
		pointer-events: none;
		transition:
			--west 0.3s,
			--east 0.3s;
	}
	@property --west {
		syntax: '<color>';
		inherits: false;
		initial-value: transparent;
	}
	@property --east {
		syntax: '<color>';
		inherits: false;
		initial-value: transparent;
	}
	.walker {
		position: absolute;
		left: 27%;
		top: calc(var(--height) * 1.012 - var(--ah) * (1 - var(--foot)));
		width: var(--size);
		translate: -50% -98%;
		z-index: 3;
	}
	.lead {
		left: 0;
		top: 0;
		transition: filter 0.6s;
	}
	.late .walker,
	[data-late] .lead {
		filter: brightness(0.8) saturate(0.9);
	}
	/* Whoever comes the other way: behind him on the path, or right before the lens. */
	.meet,
	.air {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 2;
		pointer-events: none;
	}
	.meet {
		max-width: none;
		visibility: hidden;
	}
	.front {
		z-index: 4;
	}
	/* A light somebody has lit, where the page draws the pictures. */
	.lamplight {
		position: absolute;
		translate: -50% -50%;
		pointer-events: none;
		background: radial-gradient(closest-side, rgb(255 214 140 / 0.72), rgb(255 160 70 / 0.34) 45%, transparent);
		mix-blend-mode: screen;
	}
	/* What the wind carries passes faintly behind the words. */
	.air {
		width: 100%;
		height: 100%;
	}
	.bolt {
		position: absolute;
		inset: 0;
		z-index: 2;
		background: #e9f2ea;
		opacity: 0;
		pointer-events: none;
		animation: bolt 0.9s ease-out;
	}
	@keyframes bolt {
		12% {
			opacity: 0.42;
		}
	}
	/* The rounded red frame of the film. It never changes size: it grows out of view. */
	.gate,
	.journey:not(.animated) section:is(:first-of-type, :last-of-type)::after {
		content: '';
		position: absolute;
		inset: var(--rim);
		z-index: 5;
		border-radius: clamp(1.1rem, 2.4vw, 2.4rem);
		box-shadow:
			0 0 0 5rem var(--poppy),
			inset 0 0 0 1px rgb(70 12 6 / 0.45),
			inset 0 0 5rem rgb(40 14 4 / 0.28);
		pointer-events: none;
	}
	/* Where the pictures are simply stacked, the bar is solid and the frame starts below it. */
	.journey:not(.animated) section:is(:first-of-type, :last-of-type)::after {
		top: var(--bar);
		z-index: 3;
		box-shadow:
			0 0 0 7rem var(--poppy),
			inset 0 0 0 1px rgb(70 12 6 / 0.45);
	}
	/* Grown as it is: drawing that shadow anew at every step is what made the first one stumble. */
	.animated .gate {
		will-change: transform;
	}
	.wind {
		position: absolute;
		right: calc(var(--rim) + 0.8rem);
		bottom: calc(var(--rim) + 0.8rem);
		z-index: 6;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: rgb(11 47 51 / 0.72);
		color: var(--cream);
		cursor: pointer;
		transition: background-color 160ms;
	}
	.wind:hover {
		background: var(--forest);
	}
	/* Over a picture one ring is lost on the bright or on the dark parts: a light one on a dark band is not. */
	.wind:focus-visible,
	.walker :global(button:focus-visible) {
		outline: 2px solid var(--cream);
		outline-offset: 2px;
		box-shadow: 0 0 0 6px var(--forest);
	}
	.wind[hidden] {
		display: none;
	}
	.walker::before {
		content: '';
		position: absolute;
		z-index: -1;
		bottom: 0;
		left: 16%;
		width: 68%;
		height: 9%;
		border-radius: 50%;
		background: #241e1988;
		filter: blur(3px);
	}

	/* After the last stop the picture stays, first for a rest and then while the foot of
	   the page comes up over the grass. */
	.animated {
		/* Never taller than the window, however large the visitor's text is. */
		--height: 100dvh;
		--unit: 100svh;
		height: calc(var(--unit) * (var(--count) - 1) + var(--height) + 30svh + var(--tail, 0px));
		margin-bottom: calc(-1 * var(--tail, 0px));
	}
	.animated .landmark {
		top: calc(var(--stop) * var(--unit));
	}
	.animated .stage {
		position: sticky;
		top: 0;
		height: var(--height);
		overflow: clip;
	}
	.animated section {
		position: absolute;
		inset: 0;
		height: auto;
		pointer-events: none;
	}
	.animated .current {
		pointer-events: auto;
	}
	.animated section:not(.on) {
		visibility: hidden;
	}
	/* Unseen, but still there for the keyboard and for a screen reader. */
	.animated section:not(.on) .pane {
		visibility: visible;
		opacity: 0;
	}
	/* The next country comes in behind a long soft edge that crosses the screen as he
	   walks. The edge and the pictures only ever move, so nothing is drawn twice. */
	.animated .wipe {
		right: calc(-1 * var(--feather));
	}
	/* The west picture is always opaque. Only the approaching edge needs a mask. */
	.animated .incoming .wipe {
		mask-image: linear-gradient(
			90deg,
			transparent,
			rgb(0 0 0 / 0.1) calc(var(--feather) * 0.2),
			rgb(0 0 0 / 0.5) calc(var(--feather) * 0.5),
			rgb(0 0 0 / 0.9) calc(var(--feather) * 0.8),
			black var(--feather)
		);
	}
	.animated .view {
		right: var(--feather);
	}
	.animated .on :is(.wipe, .view, .art, .pane),
	.lead {
		will-change: transform;
	}
	.animated .pane {
		z-index: 1;
	}
	/* The breathing line changes letter spacing, so let it rest off camera. */
	.animated:not(.covered) section:not(.on) :global(.breath > span),
	.covered section :global(.breath > span) {
		animation-play-state: paused;
	}

	@media (max-aspect-ratio: 4/3) {
		.journey {
			--ah: min(89svh, 72vw);
		}
		/* The picture lies under open sky here, and fades up into it. */
		.art::after {
			content: '';
			position: absolute;
			inset: -1px -18% 80% -34%;
			background: linear-gradient(var(--sky), transparent);
		}
		.above {
			display: none;
		}
	}
	@media (max-aspect-ratio: 1/1), (max-width: 760px) and (orientation: portrait) {
		.journey {
			--ah: min(63svh, 126vw);
			--size: 64px;
			--feather: 60vw;
		}
		.art,
		.map {
			left: max(100% - var(--aw), 64% - 0.77 * var(--aw));
		}
		.walker {
			left: 24%;
		}
		.lead {
			left: 0;
		}
	}
	@media (max-height: 740px) and (orientation: portrait) {
		.journey {
			--ah: 50svh;
		}
	}
	/* In a short window the last words reach down to the bright mist. */
	@media (max-height: 740px) and (min-aspect-ratio: 4/3) {
		section:last-of-type .view::after {
			background:
				linear-gradient(var(--sky), transparent max(16%, 1.65 * var(--bar))), linear-gradient(90deg, color-mix(in srgb, var(--sky) 88%, transparent) 16%, transparent 58%);
			mask-image: linear-gradient(black 62%, transparent 84%);
		}
	}
	@media (max-height: 640px) and (orientation: landscape) {
		.journey {
			--height: max(100dvh, 24rem);
			--unit: max(100svh, 24rem);
			--size: 60px;
		}
	}
	@media (max-height: 539px) and (orientation: landscape) {
		.journey {
			--height: max(100dvh, 20rem);
		}
		.view::after {
			background:
				linear-gradient(var(--sky), transparent 32%), linear-gradient(90deg, color-mix(in srgb, var(--sky) 90%, transparent) var(--calm, 5%), transparent var(--clear, 66%));
			mask-image: linear-gradient(black 63%, transparent 90%);
		}
		/* The last stop has one more row of links, over the bright mist. */
		section:last-of-type .view::after {
			mask-image: linear-gradient(black 76%, transparent 94%);
		}
	}
	@media (max-height: 539px) and (max-width: 720px) and (orientation: landscape) {
		.journey {
			--calm: 40%;
			--clear: 76%;
		}
	}
	@media (max-height: 539px) and (max-width: 600px) and (orientation: landscape) {
		.journey {
			/* Taller than the screen: the words need this much sky. */
			--height: max(100dvh, 26rem);
			--calm: 44%;
		}
	}
</style>
