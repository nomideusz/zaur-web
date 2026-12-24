// The same ten stops once the clock over the raven's hill has been started: the same country,
// dark, and nobody in red in it. The pictures are fetched only when night has fallen.
import valley from './nights/valley.webp';
import studio from './nights/studio.webp';
import shop from './nights/shop.webp';
import mail from './nights/mail.webp';
import jobs from './nights/jobs.webp';
import kompi from './nights/kompi.webp';
import kruk from './nights/kruk.webp';
import kino from './nights/kino.webp';
import festivals from './nights/festivals.webp';
import summit from './nights/summit.webp';
import type { Scene } from './scenes';

/** By the stop they are at. */
export const nights: Record<string, Scene> = {
	top: {
		art: valley,
		sky: '#021723',
		tiny: 'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADwAwCdASoYAA4APrVInkmnJCKhMAgA4BaJYwC7AGlfxh/tjXlt+WpiAP7+tq0NDFJOrr74Paqtqfwf5xH3OXGJVAHJUO328t3WmDXbvH/gia/XrS3NwSve05NhJAXfaZts3ofxvP1/72evHUMSQAAA',
		road: [0.964, 0.943, 0.905, 0.875, 0.837],
		night: true,
		late: true
	},
	szkolyjogi: {
		art: studio,
		sky: '#081d24',
		tiny: 'data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAADQAgCdASoYAA4AAoBCJYwAHB9wEANSQlm7bR8o2lmAAP766W1T3gwmbOR9Ldpg22hTeIU7aj/5YVFmIP543Oc/velrhgMgP/ZDt+c0Ity89R1TSUNwfU9voj4PZJ8hCjpWAAAA',
		road: [0.943, 0.918, 0.889, 0.857, 0.823],
		night: true,
		late: true,
		rest: 'sit'
	},
	fixtar: {
		art: shop,
		sky: '#021a23',
		tiny: 'data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAADQAwCdASoYAA4APrVMnkmnJKKhMAgA4BaJQBYdjSv8zTXIeFyYmMAA/v62s0dT0hlmB4Fr+Q0f24X/3jcrrLiOnoOndW4VNz/Brt4M+wffNvI3gAtdXXHLwbHhbqhrwDXTt1fVp5f2Xp0tQHCa9KEdTaRqQAAA',
		road: [0.968, 0.946, 0.914, 0.887, 0.862],
		night: true,
		late: true,
		rest: 'look_up'
	},
	zaur: {
		art: mail,
		sky: '#02121a',
		tiny: 'data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAAAQBACdASoYAA4APrVMnkmnJKKhMAgA4BaJYwCdACHfwkPiA6amTTH/oAD+93Kt+9Ce4tJDDpa1k4PYEt7JnHRgZ6VGkQ+rtvnq49wSnK0PmBrN84SGGi+I+57o8yj6VxCcgeGos2d5sI27IMYoaFYVI0ReXZMP1W1KBJRsR+lFfO4AAAA=',
		road: [0.978, 0.952, 0.93, 0.9, 0.859],
		night: true,
		late: true
	},
	jobs: {
		art: jobs,
		sky: '#021926',
		tiny: 'data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAADQAwCdASoYAA4ALoVarVaipycnBwCESxgFh2Id/XKjcjXon6hinAAA/vtl9489/Dcrx7GrenJG/PAy5Tk+wCaWn5V6aRpcszhXsm4doa3Mpe3OX2rinwQcWY9z+iHUEmLEay1sxQUmAA==',
		road: [0.955, 0.932, 0.91, 0.885, 0.862],
		night: true,
		late: true,
		rest: 'look_up'
	},
	kompi: {
		art: kompi,
		sky: '#031b23',
		tiny: 'data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAADwAwCdASoYAA4APrVIn0onJCKhsAgA4BaJYwCdACHfp89twd2v8B4AAP72gk1poaF4jdXvRd+IQ90JxAgq9XMKdPxkw0afh4koEJ+IVJXdUtNdbIE/JQfFPRERNbn9zN+S3WulAG1qJPatvPGJk7TCBECGkrZGPGwvDZAA',
		road: [0.93, 0.91, 0.884, 0.857, 0.826],
		night: true,
		late: true
	},
	kruk: {
		art: kruk,
		sky: '#071c22',
		tiny: 'data:image/webp;base64,UklGRowAAABXRUJQVlA4IIAAAAAQBACdASoYAA4APrVKoUmnJCOhMAgA4BaJYwCdACHgBq4cIosUEkS2YAD+9oeOq/BNwhmfzUcZT/pBDeHLnQRKUJi/6ah2bwcqx7B6q5VnUGvm9rrz0gPsJWBHRdw2GjMm4SUXMu8Bij3g1M+p+J8SClQbh4G0eYvYh0BJqJAAAA==',
		road: [0.99, 0.956, 0.92, 0.886, 0.849],
		night: true,
		late: true,
		rest: 'look_up'
	},
	kino: {
		art: kino,
		sky: '#031820',
		tiny: 'data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAADwAwCdASoYAA4APrVIn0mnJCKhMAgA4BaJZQCdACHf1iR70CwMmLiAAP73ctj+ikfvlNhq2kh7+wHYTSmR0OBZFEEYaNdlYxQIBUdV3MMdZWISz1gV2zx8MxiehxtrMh3OUnZFNKRv9mROvYa0tqoAAAA=',
		road: [0.959, 0.943, 0.916, 0.891, 0.868],
		night: true,
		late: true,
		rest: 'sit'
	},
	festivals: {
		art: festivals,
		sky: '#01191e',
		tiny: 'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAADwAwCdASoYAA4APrUwqVCnIiSjGADgFoljALsAaF+3akHvJe+c+6EAAP7+SIIdU+KUf10cyrm+2ujR5/UgDWqiQW25Ky93bYJRBPi81GWuLgtQZKHXG5tetVQreYTBW8nKEJs8Nkv3JOal8/0fRAAA',
		road: [0.961, 0.927, 0.893, 0.863, 0.836],
		night: true,
		late: true,
		rest: 'sit'
	},
	contact: {
		art: summit,
		sky: '#061e23',
		tiny: 'data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAAAwBACdASoYAA4APrUwqVCnIiSjGADgFoljAJ0ygyWMSaGNZLLx8UQSiwAA/vaGax05ZyjJgoaQ8j1eQNaq+GT9qEIXBT4JfvqERMazQ+dE5tMUZWVNbbtY6PrOvmwzlfVUwRR/S+bPnrsvq4UmfTgqYI8HcB1yhDCcAA==',
		road: [0.984, 0.95, 0.914, 0.878, 0.839],
		night: true,
		late: true,
		rest: 'sit'
	}
};
