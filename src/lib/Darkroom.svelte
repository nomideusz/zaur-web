<script lang="ts">
	// svelte-geometrize and svelte-media on one picture: a cat until a visitor brings
	// their own. The cat's fit is prebuilt and only replays; a preset or
	// a dropped photo fits for real in a worker, loaded on that first request.
	// Nothing leaves the tab. processAndStore needs sharp, so the files below are
	// the browser's own encodes, cut to the package's sizes, qualities and keys.
	import { onMount } from 'svelte';
	import { PRESETS, placeholderToSvg, shapeCount, takeShapes, type GeometrizePlaceholder, type GeometrizePreset } from '@nomideusz/svelte-geometrize';
	import { IMAGE_SIZES, SIZE_QUALITY, generateMediaKey, getStorageKey, validateImageFile } from '@nomideusz/svelte-media';
	import cat from '#lib/cat.webp';
	import catFit from '#lib/cat.webp?shapes=100&geometrize';
	import Tape from '#lib/Tape.svelte';
	import Install from '#lib/Install.svelte';
	import PhoneFold from '#lib/PhoneFold.svelte';
	import PkgLinks from '#lib/PkgLinks.svelte';
	import UsedIn, { type UsedList } from '#lib/UsedIn.svelte';
	import { opened } from '#lib/opened.svelte';
	import { t } from '#lib/i18n';
	import type { FitRequest } from '#lib/fit.worker';

	let {
		locale,
		version,
		npmOf,
		linksOf,
		usedIn
	}: {
		locale: string;
		version: (id: string) => string;
		npmOf: (id: string) => string | undefined;
		linksOf: (id: string) => { docs?: string; source?: string };
		usedIn: (id: string) => UsedList | null;
	} = $props();

	const SHAPES = 100;
	const MAX_FILE = 30 * 1024 * 1024;
	const presets = Object.keys(PRESETS) as GeometrizePreset[];
	const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	let root: HTMLElement;
	let picker = $state<HTMLInputElement>();
	// svelte-ignore state_referenced_locally
	let fit = $state<GeometrizePlaceholder>(catFit);
	let photo = $state({ url: cat, name: 'cat.webp', bytes: 0, width: 640, height: 640 });
	let preset = $state<GeometrizePreset>('triangles');
	let shown = $state(0);
	let busy = $state(false);
	let error = $state('');
	let over = $state(false);
	// A square loupe over the shapes, in percent of the stage. A wipe from one edge
	// showed nearly the whole photo to a pointer arriving from the far side; this
	// shows the same small window from any direction.
	let lens = $state<{ x: number; y: number; rx: number; ry: number } | null>(null);
	let held = $state(false);
	let files = $state<{ size: string; key: string; dims: string; fit: string; bytes: number; href: string; name: string }[]>([]);
	let lossy = $state(true);
	let lines = $state<{ id: number; pkg: string; call: string; out: string; stopped?: boolean }[]>([]);
	let lineId = 0;

	const total = $derived(shapeCount(fit));
	const svg = $derived(placeholderToSvg(takeShapes(fit, Math.max(1, shown))));
	const fitBytes = $derived(JSON.stringify(takeShapes(fit, Math.max(1, shown))).length);
	const kb = $derived(new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }));
	const fmt = (b: number) => (b >= 1e6 ? new Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(b / 1e6) : kb.format(b / 1000));
	const smaller = $derived(photo.bytes && fitBytes ? Math.round(photo.bytes / fitBytes) : 0);

	const usedGeometrize = $derived(usedIn('svelte-geometrize'));
	const usedMedia = $derived(usedIn('svelte-media'));

	const log = (pkg: string, call: string, out: string, stopped = false) => (lines = [{ id: ++lineId, pkg, call, out, stopped }, ...lines].slice(0, 12));

	// The fit is ordered, so a replay is the picture sharpening: slow while each
	// shape still changes a lot, then a rush through the fine detail.
	let frame = 0;
	function replay() {
		cancelAnimationFrame(frame);
		if (reduced()) {
			shown = total;
			return;
		}
		const began = performance.now();
		const tick = (now: number) => {
			const p = Math.min(1, (now - began) / 2200);
			shown = Math.max(1, Math.ceil(total * p ** 2.4));
			if (p < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	}

	let worker: Worker | undefined;
	let job = 0;
	let pixels: Omit<FitRequest, 'id' | 'preset' | 'shapes'> | undefined;

	/** Decodes the photo once: 128px for the fitter (more buys nothing), the rest for the files. */
	async function decode(blob: Blob) {
		const bitmap = await createImageBitmap(blob);
		const scale = Math.min(1, 128 / Math.max(bitmap.width, bitmap.height));
		const width = Math.max(1, Math.round(bitmap.width * scale));
		const height = Math.max(1, Math.round(bitmap.height * scale));
		const c = document.createElement('canvas');
		c.width = width;
		c.height = height;
		const ctx = c.getContext('2d', { willReadFrequently: true })!;
		ctx.drawImage(bitmap, 0, 0, width, height);
		pixels = { rgba: ctx.getImageData(0, 0, width, height).data, width, height, sourceWidth: bitmap.width, sourceHeight: bitmap.height };
		return bitmap;
	}

	async function refit() {
		if (!pixels) await decode(await (await fetch(photo.url)).blob()).then((b) => b.close());
		if (!pixels) return;
		const id = ++job;
		busy = true;
		worker ??= new Worker(new URL('./fit.worker.ts', import.meta.url), { type: 'module' });
		const done = (e: MessageEvent) => {
			if (e.data.id !== id) return;
			worker?.removeEventListener('message', done);
			busy = false;
			if (e.data.error) {
				error = t('darkroom.failed');
				return;
			}
			fit = e.data.placeholder;
			log('svelte-geometrize', `fitShapes(rgba, ${pixels!.width}, ${pixels!.height}, { preset: '${preset}', shapes: ${SHAPES} })`, t('darkroom.fitted', { n: shapeCount(fit), ms: Math.round(e.data.ms) }));
			replay();
		};
		worker.addEventListener('message', done);
		worker.postMessage({ ...pixels, rgba: pixels.rgba, id, preset, shapes: SHAPES });
	}

	// The held photo covers the shapes, so whatever changes the shapes uncovers them.
	function usePreset(p: GeometrizePreset) {
		held = false;
		if (p === preset) return;
		preset = p;
		error = '';
		void refit();
	}

	/** svelte-media's sizes and qualities, encoded by this browser. */
	async function encode(bitmap: ImageBitmap) {
		for (const f of files) URL.revokeObjectURL(f.href);
		const out: typeof files = [];
		const filename = generateMediaKey();
		for (const [size, spec] of Object.entries(IMAGE_SIZES) as [keyof typeof IMAGE_SIZES, (typeof IMAGE_SIZES)[keyof typeof IMAGE_SIZES]][]) {
			const cover = spec.fit === 'cover';
			const ratio = cover ? Math.max(spec.width / bitmap.width, spec.height / bitmap.height) : Math.min(1, spec.width / bitmap.width, spec.height / bitmap.height);
			const w = cover ? Math.min(spec.width, bitmap.width) : Math.round(bitmap.width * ratio);
			const h = cover ? Math.min(spec.height, bitmap.height) : Math.round(bitmap.height * ratio);
			const c = document.createElement('canvas');
			c.width = w;
			c.height = h;
			const sw = cover ? w / ratio : bitmap.width;
			const sh = cover ? h / ratio : bitmap.height;
			c.getContext('2d')!.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, w, h);
			const blob = await new Promise<Blob | null>((go) => c.toBlob(go, 'image/webp', SIZE_QUALITY[size] / 100));
			if (!blob) continue;
			// Safari and older browsers cannot encode WebP, and hand back a PNG instead: say so.
			lossy = blob.type === 'image/webp';
			const key = getStorageKey('uploads', 'demo', filename, size);
			out.push({ size, key, dims: `${w}×${h}`, fit: spec.fit, bytes: blob.size, href: URL.createObjectURL(blob), name: key.split('/').pop()! });
		}
		files = out;
		log('svelte-media', `getStorageKey('uploads', 'demo', '${filename.slice(0, 8)}….webp', size)`, t('darkroom.keys', { n: out.length }));
	}

	async function take(file: File) {
		error = '';
		const check = validateImageFile(file, { maxFileSize: MAX_FILE });
		log('svelte-media', `validateImageFile(${JSON.stringify(file.type || file.name)}, ${fmt(file.size)})`, check.valid ? 'valid' : String(check.code), !check.valid);
		if (!check.valid) {
			error = check.code === 'file-too-large' ? t('darkroom.tooBig', { max: fmt(MAX_FILE) }) : check.code === 'empty' ? t('darkroom.empty') : t('darkroom.badType');
			return;
		}
		let bitmap: ImageBitmap;
		try {
			bitmap = await decode(file);
		} catch {
			error = t('darkroom.unreadable');
			return;
		}
		if (photo.url !== cat) URL.revokeObjectURL(photo.url);
		photo = { url: URL.createObjectURL(file), name: file.name, bytes: file.size, width: bitmap.width, height: bitmap.height };
		held = false;
		await encode(bitmap);
		bitmap.close();
		void refit();
	}

	const choose = (e: Event & { currentTarget: HTMLInputElement }) => {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (file) void take(file);
	};
	function drop(e: DragEvent) {
		e.preventDefault();
		over = false;
		const file = e.dataTransfer?.files[0];
		if (file) void take(file);
	}
	function point(e: PointerEvent & { currentTarget: HTMLElement }) {
		const box = e.currentTarget.getBoundingClientRect();
		const half = Math.min(box.width, box.height) * 0.2;
		lens = {
			x: ((e.clientX - box.left) / box.width) * 100,
			y: ((e.clientY - box.top) / box.height) * 100,
			rx: (half / box.width) * 100,
			ry: (half / box.height) * 100
		};
	}
	const reveal = $derived(
		held ? 'none' : lens ? `inset(${lens.y - lens.ry}% ${100 - lens.x - lens.rx}% ${100 - lens.y - lens.ry}% ${lens.x - lens.rx}%)` : 'inset(0 100% 0 0)'
	);

	onMount(() => {
		const seen = new IntersectionObserver(
			async ([e]) => {
				if (!e.isIntersecting) return;
				seen.disconnect();
				replay();
				// The cat's own file sizes, by the same path a dropped photo takes.
				const blob = await (await fetch(cat)).blob();
				photo.bytes = blob.size;
				const bitmap = await createImageBitmap(blob);
				await encode(bitmap);
				bitmap.close();
			},
			{ rootMargin: '-25% 0px' }
		);
		seen.observe(root);
		// A pasted image counts as a dropped one, unless the paste is going into a field.
		const paste = (e: ClipboardEvent) => {
			const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'));
			const box = root.getBoundingClientRect();
			if (!file || box.bottom < 0 || box.top > innerHeight) return;
			if ((e.target as Element).closest?.('input, textarea, [contenteditable]')) return;
			void take(file);
		};
		addEventListener('paste', paste);
		return () => {
			seen.disconnect();
			removeEventListener('paste', paste);
			cancelAnimationFrame(frame);
			worker?.terminate();
			for (const f of files) URL.revokeObjectURL(f.href);
			if (photo.url !== cat) URL.revokeObjectURL(photo.url);
		};
	});
</script>

<section class="part" id="darkroom" aria-labelledby="darkroom-h" bind:this={root}>
	<header>
		<h2 id="darkroom-h">{t('darkroom.title')}</h2>
		<p class="lede">{t('darkroom.lede')}</p>
	</header>

	<div class="darkroom window">
	<div class={['media', { over }]} role="group" aria-label={t('darkroom.stage')} ondragover={(e) => { e.preventDefault(); over = true; }} ondragleave={() => (over = false)} ondrop={drop}>
		<div class="stage" style:aspect-ratio="{photo.width} / {photo.height}" style:--ratio={photo.width / photo.height} onpointermove={point} onpointerdown={point} onpointerleave={() => (lens = null)} role="presentation">
			<!-- Generated by svelte-geometrize from numbers: no text from the file reaches it. -->
			<div class="shapes" aria-hidden="true">{@html svg}</div>
			<img class="photo" src={photo.url} alt={t('darkroom.alt')} style:clip-path={reveal} />
			{#if lens && !held}<span class="lens" style:left="{lens.x - lens.rx}%" style:top="{lens.y - lens.ry}%" style:width="{lens.rx * 2}%" style:height="{lens.ry * 2}%" aria-hidden="true"></span>{/if}
			{#if busy}<span class="status" role="status"><i aria-hidden="true"></i>{t('darkroom.fitting', { tries: (SHAPES * 5000).toLocaleString(locale) })}</span>{/if}
		</div>
	</div>

	<div class="body">
		<p class="row">
			<button type="button" class="act" onclick={() => picker?.click()}>{t('darkroom.use')}</button>
			<button type="button" class="act quiet" aria-pressed={held} onclick={() => (held = !held)}>{t(held ? 'darkroom.showShapes' : 'darkroom.showPhoto')}</button>
			<input bind:this={picker} class="sr" type="file" accept="image/*" tabindex="-1" aria-hidden="true" onchange={choose} />
		</p>
		<p class={['note', { bad: error }]} role={error ? 'alert' : undefined}>{error || t('darkroom.private')}</p>

		<section id="pkg-svelte-geometrize" class="package">
			<header><h3><a href={npmOf('svelte-geometrize')}>svelte-geometrize</a></h3><PkgLinks {...linksOf('svelte-geometrize')} /><span>{version('svelte-geometrize')}</span></header>
			<div class="seg" role="group" aria-label={t('darkroom.preset')}>
				{#each presets as p (p)}<button type="button" aria-pressed={preset === p} disabled={busy} onclick={() => usePreset(p)}>{p}</button>{/each}
			</div>
			<label class="range">
				<span>{t('darkroom.shapes', { n: Math.max(1, shown), total })}</span>
				<input type="range" min="1" max={total} value={Math.max(1, shown)} oninput={(e) => { cancelAnimationFrame(frame); held = false; shown = +e.currentTarget.value; }} />
			</label>
			<p class="weight">
				<b>{kb.format(fitBytes / 1000)}</b>
				<span>{smaller > 1 ? t('darkroom.weight', { photo: fmt(photo.bytes), times: smaller }) : ' '}</span>
			</p>
			<div class="foot">
				<Install cmd="npm i @nomideusz/svelte-geometrize" />
				{#if usedGeometrize}<p class="used"><UsedIn list={usedGeometrize} /></p>{/if}
			</div>
		</section>

		<section id="pkg-svelte-media" class={['package', { shut: !opened['svelte-media'] }]}>
			<header><h3><a href={npmOf('svelte-media')}>svelte-media</a></h3><PkgLinks {...linksOf('svelte-media')} /><span>{version('svelte-media')}</span><PhoneFold id="svelte-media" name="svelte-media" /></header>
			<div class="inside">
				<ul class="files">
					{#each files as f (f.key)}
						<li><a href={f.href} download={f.name}><code>{f.name}</code></a><span>{f.dims}</span><span>{f.fit}</span><span>{kb.format(f.bytes / 1000)}</span></li>
					{:else}
						<!-- The rows' height from the first paint, so the sections below never move. -->
						{#each Object.entries(IMAGE_SIZES) as [size, spec] (size)}
							<li><span>{size}</span><span>—</span><span>{spec.fit}</span><span>—</span></li>
						{/each}
					{/each}
				</ul>
				<p class="used">{t(lossy ? 'darkroom.files' : 'darkroom.filesPng')}</p>
				<div class="foot">
					<Install cmd="npm i @nomideusz/svelte-media" />
					{#if usedMedia}<p class="used"><UsedIn list={usedMedia} /></p>{/if}
				</div>
			</div>
		</section>

		<div class="trace"><Tape {lines} label={t('darkroom.tape')} empty={t('machine.tapeEmpty')} /></div>
	</div>
	</div>
</section>

<style>
	.darkroom {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		margin-top: 2rem;
	}
	.media {
		display: grid;
		place-items: start center;
		padding: clamp(1rem, 2vw, 2rem);
		border-right: 1px solid var(--line);
		background: var(--mist);
		transition: background-color 160ms;
	}
	.media.over {
		background: var(--dawn);
	}
	/* The picture rides beside the taller column of readings. */
	.stage {
		position: sticky;
		top: calc(var(--bar) + 2vw);
		width: 100%;
		/* Never taller than most of the screen, whatever the picture's shape. */
		max-width: min(100%, calc(74vh * var(--ratio, 1)));
		overflow: hidden;
		border-radius: var(--nook);
		background: var(--paper);
		cursor: crosshair;
		touch-action: pan-y;
	}
	.shapes,
	.photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.shapes :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}
	.photo {
		display: block;
		object-fit: cover;
	}
	.lens {
		position: absolute;
		border: 2px solid var(--cream);
		pointer-events: none;
	}
	.status {
		position: absolute;
		left: 0.75rem;
		bottom: 0.75rem;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.9rem;
		border-radius: 99px;
		background: var(--forest);
		color: var(--cream);
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	.status i {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		background: var(--ember);
		animation: blink 1s steps(2, jump-none) infinite;
	}
	@keyframes blink {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.25;
		}
	}
	.body {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		padding: 1.25rem 1.25rem 0;
	}
	.note {
		padding: 0.6rem 1.25rem 1rem;
		color: var(--quiet);
		font-size: 0.875rem;
	}
	.note.bad {
		color: inherit;
		font-weight: 700;
	}
	.package {
		display: grid;
		gap: 0.75rem;
		padding: 0 1.25rem 1rem;
		border-top: 1px solid var(--line);
		scroll-margin-top: calc(var(--bar) + 1rem);
	}
	.inside {
		display: grid;
		gap: 0.6rem;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1rem;
	}
	.package:target {
		background: var(--mist);
	}
	.package header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding-top: 0.9rem;
		font-variant-numeric: tabular-nums;
	}
	.package header > span {
		color: var(--quiet);
		font-size: 0.875rem;
	}
	h3 {
		font-size: 1.1875rem;
	}
	h3 a {
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.weight {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.1rem 0.75rem;
		font-variant-numeric: tabular-nums;
	}
	.weight b {
		font-size: clamp(1.75rem, 2.6vw, 2.75rem);
		line-height: 1;
		letter-spacing: -0.03em;
	}
	.weight span {
		font-size: 0.875rem;
	}
	.used {
		color: var(--quiet);
		font-size: 0.8125rem;
		line-height: 1.35;
	}
	.files {
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
	}
	.files li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 5.5rem 3.25rem 4rem;
		gap: 0 0.75rem;
		padding: 0.25rem 0;
		border-top: 1px solid var(--line);
	}
	.files li > :last-child {
		text-align: right;
	}
	/* The keys share one long id: keep their size prefix, clip the rest. */
	.files a {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.files code {
		font: inherit;
	}
	.trace {
		flex: 1 0 8rem;
		height: 8rem;
		overflow: hidden;
	}
	.trace :global(.tape) {
		min-height: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.status i {
			animation: none;
		}
	}
	@media (max-width: 900px) {
		.darkroom {
			grid-template-columns: minmax(0, 1fr);
			margin-inline: calc(var(--edge) * -0.4);
		}
		.media {
			order: 1;
			border-right: 0;
			border-block: 1px solid var(--line);
		}
		.stage {
			position: relative;
			top: 0;
			max-width: 100%;
		}
		.body {
			display: contents;
		}
		.row,
		.note {
			order: 0;
			padding-inline: 1rem;
		}
		.package,
		.trace {
			order: 2;
		}
		.package {
			padding-inline: 1rem;
		}
		.package:first-of-type {
			border-top: 0;
		}
		.package header {
			align-items: center;
		}
		.shut .inside {
			display: none;
		}
		.weight span {
			flex-basis: 100%;
		}
	}
</style>
