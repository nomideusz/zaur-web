<script lang="ts">
	// The red flag: one flat piece of cloth, drawn in thin upright strips that each ride
	// the same wave a moment later.
	import art from './props/flag.webp';
	import { wind } from './wind.svelte';

	let { seen }: { seen: boolean } = $props();

	const cloth = { width: 420, height: 250 };
	const room = 46;

	function wave(canvas: HTMLCanvasElement) {
		const pen = canvas.getContext('2d')!;
		const flat = new Image();
		let time = 3;

		function draw() {
			pen.globalCompositeOperation = 'source-over';
			pen.clearRect(0, 0, canvas.width, canvas.height);
			const strip = 4;
			const light = pen.createLinearGradient(0, 0, cloth.width * 0.97, 0);
			for (let x = 0; x < cloth.width; x += strip) {
				const far = x / cloth.width;
				const swell = far * 6.6 - time * 4.6;
				const y = room + 30 * far ** 0.8 * Math.sin(swell) + 7 * far * Math.sin(far * 13 - time * 7.3) + 16 * far * far;
				pen.drawImage(flat, x, 0, strip, cloth.height, x * 0.97, y, strip + 0.6, cloth.height);
				// Where the cloth turns away from the light it goes dark, only on the cloth.
				const slope = Math.cos(swell) * Math.min(1, far * 2.4);
				if (x % 16 === 0) light.addColorStop(far, slope > 0 ? `rgb(40 4 10 / ${0.34 * slope})` : `rgb(255 214 170 / ${-0.2 * slope})`);
			}
			// Shade all the folds with one composite pass.
			pen.globalCompositeOperation = 'source-atop';
			pen.fillStyle = light;
			pen.fillRect(0, 0, canvas.width, canvas.height);
		}
		flat.onload = draw;
		flat.src = art;

		$effect(() => {
			if (!seen || !wind.on || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
			let last = performance.now();
			let frame = requestAnimationFrame(function go(now) {
				frame = requestAnimationFrame(go);
				if (now - last < 30 || !flat.naturalWidth) return;
				time += Math.min(0.06, (now - last) / 1000);
				last = now;
				draw();
			});
			return () => cancelAnimationFrame(frame);
		});
	}
</script>

<canvas width={cloth.width} height={cloth.height + room * 2} {@attach wave}></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
	}
	/* Nobody to draw it: the cloth hangs flat. */
	@media (scripting: none) {
		canvas {
			background: url('./props/flag.webp') 0 50% / 97% auto no-repeat;
		}
	}
</style>
