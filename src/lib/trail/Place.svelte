<script lang="ts">
	// What goes on at a stop, laid over its picture in percent of it: the lamp that comes on,
	// the televisions that remember something, the film that starts once he has sat down.
	import { poses, walk } from './frames';
	import Flag from './Flag.svelte';
	import type { Scene } from './scenes';
	import Sprite from './Sprite.svelte';
	import { wind } from './wind.svelte';
	import letter from './props/letter.webp';
	import perched from './props/perched.webp';

	let { has, here, seen, flown = false, knocked = false }: { has: Scene['has']; here: boolean; seen: boolean; flown?: boolean; knocked?: boolean } = $props();
	const live = $derived(seen && wind.on);
	let step = $state(1);
	const strolls = $derived(has === 'sets' || has === 'film');

	$effect(() => {
		if (!strolls || !here || !live) return;
		const feet = setInterval(() => (step = step === 1 ? 2 : 1), 230);
		return () => clearInterval(feet);
	});
</script>

<div class={['place', has, { here, live }]} aria-hidden="true">
	{#if has === 'flag' || has === 'mast'}
		<div class="cloth"><Flag {seen} /></div>
	{:else if has === 'lamp'}
		<b class="dusk"></b>
		<b class="cone"></b>
		<b class="bulb"></b>
		<b class="pane"></b>
		{#if knocked}<b class="answer"></b>{/if}
	{:else if has === 'letterbox'}
		<img class="letter" src={letter} alt="" loading="lazy" />
		<b class="lit"></b>
	{:else if has === 'board'}
		<b class="gleam"></b>
	{:else if has === 'sets'}
		<div class="set one"><b class="snow"></b></div>
		<div class="set two"><span><Sprite pose={here && live ? walk[step] : poses.idle} /></span></div>
		<div class="set three"><b class="bars"></b></div>
	{:else if has === 'raven'}
		<img class={['perched', { flown }]} src={perched} alt="" loading="lazy" />
	{:else if has === 'film'}
		<div class="screen">
			<div class="leader"><i>3</i><i>2</i><i>1</i></div>
			<span><Sprite flat pose={here && live ? walk[step] : poses.look_up} /></span>
		</div>
	{:else if has === 'camp'}
		<b class="tent"></b>
		<b class="fire"></b>
	{/if}
</div>

<style>
	.place,
	.place > * {
		position: absolute;
	}
	.place {
		inset: 0;
		pointer-events: none;
	}
	b {
		display: block;
	}

	.cloth {
		left: 70.6%;
		top: 21.4%;
		width: 15.5%;
	}
	/* The last mast stands bare until somebody is here to raise it for. */
	.mast .cloth {
		left: 71.6%;
		top: 13.6%;
		width: 15.4%;
		scale: -1 1;
		translate: 0 90%;
		opacity: 0;
		transition:
			translate 2.6s cubic-bezier(0.3, 0.1, 0.2, 1) 0.5s,
			opacity 0.5s 0.5s;
	}
	.mast.here .cloth {
		translate: 0 0;
		opacity: 1;
	}

	/* The storm's own dusk, so that a lamp is worth lighting. */
	.lamp > b {
		opacity: 0;
	}
	.lamp.here > b {
		opacity: 1;
	}
	.lamp.here .dusk {
		opacity: 0.275;
		transition: opacity 1.4s;
	}
	.dusk {
		inset: 0 -18% 0 -34%;
		background: #001720;
	}
	.cone {
		left: 69%;
		top: 22%;
		width: 28%;
		height: 58%;
		background: radial-gradient(closest-side, rgb(255 227 155 / 0.82), rgb(255 174 97 / 0.32) 46%, transparent);
	}
	.bulb {
		left: 81.3%;
		top: 45.2%;
		width: 3.4%;
		height: 2.6%;
		border-radius: 50%;
		background: radial-gradient(closest-side, #fff7d6 40%, rgb(255 214 130 / 0.7) 70%, transparent);
	}
	.pane,
	.answer {
		left: 61%;
		top: 50%;
		width: 11%;
		height: 20%;
		background: radial-gradient(closest-side, rgb(255 190 96 / 0.7), transparent);
	}
	/* A light inside answers even while the lamp outside is flickering. */
	.answer {
		background: radial-gradient(closest-side, #fff7d6, rgb(255 190 96 / 0.88) 45%, transparent);
	}

	.letter {
		left: 58.4%;
		top: 69.2%;
		width: 4.4%;
		opacity: 0;
	}
	.lit {
		left: 73%;
		top: 47%;
		width: 15%;
		height: 28%;
		background: radial-gradient(closest-side, rgb(255 176 82 / 0.34), transparent);
		mix-blend-mode: screen;
	}

	/* One board of eighteen catches the light. */
	.gleam {
		left: 73.4%;
		top: 18.6%;
		width: 6.8%;
		height: 3.5%;
		rotate: -1deg;
		clip-path: polygon(0 14%, 81% 5%, 79% 0, 100% 46%, 82% 100%, 82% 84%, 1% 97%);
		background: linear-gradient(105deg, transparent 32%, #fff4cf 48%, transparent 64%) 130% 0 / 320% 100%;
		mix-blend-mode: soft-light;
	}
	.board.here .gleam {
		background-color: rgb(255 226 150 / 0.75);
		transition: background-color 1s 0.6s;
	}

	.set {
		overflow: hidden;
		background: #27403d;
		opacity: 0;
		box-shadow: inset 0 0 1.2em 0.4em rgb(10 30 30 / 0.7);
	}
	.set::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background:
			radial-gradient(60% 40% at 34% 12%, rgb(255 255 255 / 0.3), transparent),
			repeating-linear-gradient(rgb(8 30 32 / 0.22) 0 1px, transparent 1px 3px);
		box-shadow: inset 0 0 16px 5px rgb(8 28 30 / 0.65);
	}
	.here .set {
		opacity: 0.94;
	}
	.one {
		left: 52.5%;
		top: 55.6%;
		width: 7.6%;
		height: 12.2%;
		border-radius: 14% / 12%;
	}
	.two {
		left: 64.6%;
		top: 48.5%;
		width: 9.9%;
		height: 15.5%;
		border-radius: 13% / 12%;
		background-image: url('./valley.webp');
		background-size: 250% auto;
		background-position: 64% 92%;
	}
	@media (max-width: 760px) and (orientation: portrait) {
		.two {
			background-image: url('./valley-small.webp');
		}
	}
	.two span {
		position: absolute;
		left: 34%;
		bottom: 13%;
		width: 27%;
	}
	.three {
		left: 79.7%;
		top: 53.8%;
		width: 8.4%;
		height: 13.6%;
		border-radius: 14% / 12%;
	}
	.snow {
		position: absolute;
		inset: -40%;
		background:
			repeating-radial-gradient(circle at 17% 32%, #dfe8dd 0 0.7px, #1d3331 1px 2.3px, #8fa39c 2.6px 3.1px),
			repeating-radial-gradient(circle at 81% 73%, #f3f1e0 0 0.5px, #2d4643 1.2px 2.9px);
		background-blend-mode: difference;
	}
	.bars {
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, #f7e9c8 0 16.6%, #e9b949 0 33.3%, #4f9a94 0 50%, #86a657 0 66.6%, #e88a86 0 83.3%, #d9402a 0);
	}

	.perched {
		left: 55.4%;
		top: 68.3%;
		width: 9.4%;
		translate: 0 -97%;
	}
	.flown {
		visibility: hidden;
	}

	/* The film is only shadow: it takes light from the cloth and never from his head. */
	.screen {
		left: 62%;
		top: 37.4%;
		width: 28%;
		height: 25.7%;
		overflow: hidden;
		color: #2c1a1c;
		mix-blend-mode: multiply;
		container-type: size;
	}
	.screen span {
		position: absolute;
		left: 12%;
		bottom: 1%;
		width: 24%;
	}
	.leader {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		opacity: 0;
		background:
			linear-gradient(#2c1a1c, #2c1a1c) 50% 50% / 100% 1px no-repeat,
			linear-gradient(#2c1a1c, #2c1a1c) 50% 50% / 1px 100% no-repeat,
			radial-gradient(circle, transparent 36cqh, #2c1a1c 36.4cqh 37.4cqh, transparent 37.8cqh 41cqh, #2c1a1c 41.4cqh 42.4cqh, transparent 42.8cqh);
	}
	.leader::before {
		content: '';
		position: absolute;
		inset: 0;
		background: conic-gradient(rgb(96 60 52 / 0.5) var(--hand), transparent 0);
	}
	@property --hand {
		syntax: '<angle>';
		inherits: false;
		initial-value: 0deg;
	}
	.leader i {
		grid-area: 1 / 1;
		font: italic 900 52cqh/1 var(--display);
		opacity: 0;
	}

	.camp > b {
		mix-blend-mode: screen;
	}
	.tent {
		left: 62%;
		top: 52%;
		width: 36%;
		height: 30%;
		background: radial-gradient(closest-side, rgb(255 158 62 / 0.5), transparent);
	}
	.fire {
		left: 51%;
		top: 60%;
		width: 12%;
		height: 20%;
		background: radial-gradient(closest-side, rgb(255 150 60 / 0.55), transparent);
	}

	@media (prefers-reduced-motion: no-preference) {
		.lamp.here :is(.cone, .bulb, .pane) {
			animation: catch 1.9s steps(1, end) 0.7s backwards;
		}
		@keyframes catch {
			0%,
			18%,
			44% {
				opacity: 0;
			}
			10%,
			32% {
				opacity: 0.8;
			}
			70% {
				opacity: 1;
			}
		}
		.here .set {
			transition: opacity 0.12s;
			animation: warm 0.5s cubic-bezier(0.1, 0.8, 0.2, 1) backwards;
		}
		.here .one {
			animation-delay: 0.5s;
			transition-delay: 0.5s;
		}
		.here .three {
			animation-delay: 1s;
			transition-delay: 1s;
		}
		.here .two {
			animation-delay: 1.7s;
			transition-delay: 1.7s;
		}
		@keyframes warm {
			from {
				scale: 1 0.02;
				filter: brightness(3);
			}
		}
		.here.live {
			& .letter {
				animation: posted 8s cubic-bezier(0.3, 0, 0.6, 1) 1.2s infinite;
			}
			& .lit {
				animation: flicker 5.3s ease-in-out infinite alternate;
			}
			& .gleam {
				animation: gleam 5s ease-in-out 1.4s infinite;
			}
			& .snow {
				animation: snow 0.5s steps(1, end) infinite;
			}
			& .leader {
				animation: leader 3.7s linear 0.8s;
				&::before {
					animation: hand 1.2s linear 0.8s 3;
				}
			}
			& .leader i {
				animation: count 1.2s steps(1, end) 0.8s;
			}
			& .leader i:nth-child(2) {
				animation-delay: 2s;
			}
			& .leader i:nth-child(3) {
				animation-delay: 3.2s;
			}
			& .screen span {
				animation: stroll 15s linear 4.5s infinite backwards;
			}
			& .tent {
				animation: flicker 4.1s ease-in-out infinite alternate;
			}
			& .fire {
				animation: flicker 1.7s ease-in-out infinite alternate;
			}
		}
	}
	@keyframes posted {
		0% {
			opacity: 0;
			scale: 0.3;
		}
		8% {
			opacity: 1;
		}
		50% {
			rotate: -34deg;
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			translate: -420% -900%;
			rotate: 20deg;
			scale: 0.9;
		}
	}
	@keyframes flicker {
		20% {
			opacity: 0.75;
		}
		45% {
			opacity: 1;
		}
		70% {
			opacity: 0.62;
		}
		100% {
			opacity: 0.9;
		}
	}
	@keyframes gleam {
		45%,
		100% {
			background-position: -40% 0;
		}
	}
	@keyframes snow {
		20% {
			translate: 7% -11%;
		}
		40% {
			translate: -13% 5%;
		}
		60% {
			translate: 4% 13%;
		}
		80% {
			translate: -6% -8%;
		}
	}
	@keyframes leader {
		0%,
		99% {
			opacity: 1;
		}
	}
	@keyframes hand {
		to {
			--hand: 360deg;
		}
	}
	@keyframes count {
		0%,
		99% {
			opacity: 1;
		}
	}
	@keyframes stroll {
		0% {
			left: -26%;
		}
		100% {
			left: 104%;
		}
	}
</style>
