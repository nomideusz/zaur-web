// What the rooms sound like, made on the spot: no files, and nothing to hear until somebody
// asks for it. Remembered like the wind.
const key = 'zaur-sound';
export const sound = $state({ on: false });

let air: AudioContext | undefined;
let out: GainNode | undefined;

export function recallSound() {
	try {
		sound.on = localStorage.getItem(key) === 'on';
	} catch {
		// Then it is quiet.
	}
}
export function turnSound() {
	sound.on = !sound.on;
	try {
		if (sound.on) localStorage.setItem(key, 'on');
		else localStorage.removeItem(key);
	} catch {
		// Kept for this visit only.
	}
	if (sound.on) take();
	else void air?.suspend().catch(() => {});
}

function start() {
	if (!sound.on || !window.AudioContext) return;
	if (!air) {
		air = new AudioContext();
		out = air.createGain();
		out.gain.value = 0.5;
		// A little of the room comes back.
		const echo = air.createDelay(1);
		const less = air.createGain();
		const dull = air.createBiquadFilter();
		echo.delayTime.value = 0.13;
		less.gain.value = 0.24;
		dull.type = 'lowpass';
		dull.frequency.value = 1500;
		out.connect(air.destination);
		out.connect(echo).connect(dull).connect(less).connect(echo);
		less.connect(air.destination);
	}
	void air.resume().catch(() => {});
	return { air, out: out! };
}
/** One struck note, with the overtones of a bell, a string or a pipe. */
function strike(pitch: number, long: number, loud: number, parts: [number, number][], after = 0, soft = 0.004) {
	const room = start();
	if (!room) return;
	const at = room.air.currentTime + after;
	for (const [k, much] of parts) {
		const tone = room.air.createOscillator();
		const level = room.air.createGain();
		tone.frequency.value = pitch * k;
		level.gain.setValueAtTime(0, at);
		level.gain.linearRampToValueAtTime(loud * much, at + soft);
		level.gain.exponentialRampToValueAtTime(0.0001, at + long / Math.sqrt(k));
		tone.connect(level).connect(room.out);
		tone.start(at);
		tone.stop(at + long + 0.1);
	}
}
/** Wood, cloth and iron are noise with a shape. */
function rub(pitch: number, to: number, long: number, loud: number, after = 0) {
	const room = start();
	if (!room) return;
	const at = room.air.currentTime + after;
	const grain = room.air.createBuffer(1, Math.ceil(room.air.sampleRate * long), room.air.sampleRate);
	const data = grain.getChannelData(0);
	for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	const noise = room.air.createBufferSource();
	noise.buffer = grain;
	const shape = room.air.createBiquadFilter();
	shape.type = 'bandpass';
	shape.Q.value = 1.4;
	shape.frequency.setValueAtTime(pitch, at);
	shape.frequency.exponentialRampToValueAtTime(to, at + long);
	const level = room.air.createGain();
	level.gain.setValueAtTime(loud, at);
	level.gain.exponentialRampToValueAtTime(0.0001, at + long);
	noise.connect(shape).connect(level).connect(room.out);
	noise.start(at);
}

const metal: [number, number][] = [[1, 1], [2.76, 0.5], [5.4, 0.25]];
export const take = () => (strike(660, 0.5, 0.12, metal), strike(990, 0.6, 0.08, metal, 0.07));
export const refuse = () => rub(180, 120, 0.16, 0.5);
export const slide = () => rub(420, 160, 0.42, 0.4);
export const click = () => (rub(2400, 900, 0.05, 0.5), strike(1400, 0.05, 0.06, metal));
export const tick = () => rub(3200, 1800, 0.025, 0.22);
export const lamp = () => (rub(1800, 600, 0.05, 0.5), strike(220, 0.8, 0.05, [[1, 1], [1.5, 0.4]], 0.04, 0.2));
export const star = (i: number) => strike([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][i % 9]!, 1.6, 0.07, [[1, 1], [2, 0.3], [3, 0.12]]);
export const caw = () => (rub(900, 620, 0.2, 0.9), rub(820, 540, 0.24, 0.8, 0.3));
export const bowl = (loud = 0.16) => strike(196, 5.5, loud, [[1, 1], [2.71, 0.5], [5.2, 0.18]], 0, 0.05);
export const bell = (times: number) => {
	for (let i = 0; i < times; i++) strike(130, 4.5, 0.2, [[1, 1], [2, 0.6], [2.4, 0.5], [3, 0.3], [4.1, 0.2]], i * 1.15);
};
/** The organ's own voice. */
export const pipe = (pitch: number, long: number, after: number) => strike(pitch, long, 0.07, [[1, 1], [2, 0.6], [3, 0.35], [4, 0.2], [6, 0.1]], after, 0.03);
/** What comes out of the wireless. */
export const hiss = (long = 0.3) => rub(1900, 2600, long, 0.16);
export const knock = (times: number) => {
	for (let i = 0; i < times; i++) rub(420, 190, 0.09, 0.8, i * 0.36);
};
export const creak = () => (rub(520, 700, 0.5, 0.3), rub(690, 480, 0.6, 0.3, 0.6));
export const reel = () => {
	for (let i = 0; i < 14; i++) rub(2600, 1500, 0.03, 0.24, i * 0.085);
};
/** Somebody hums: the organ's nine notes, or as many of them, without the organ. */
export const tune = (notes: number, soft = false) => {
	const all = [392, 440, 494, 587, 523, 440, 494, 392, 330];
	for (let i = 0; i < notes; i++) strike(all[i % 9]! / (soft ? 2 : 1), 0.7, soft ? 0.12 : 0.07, soft ? [[1, 1], [2, 0.18]] : [[1, 1], [2, 0.5], [3, 0.3]], i * 0.34, 0.08);
};
export const steam = () => rub(2600, 5200, 1.8, 0.2);
