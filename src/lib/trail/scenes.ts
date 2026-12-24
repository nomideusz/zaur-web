// The country Zaur walks through, one picture per stop, each a still from the same worn
// travel film; the last three lie off the trail, one at the head of each other page.
// Every picture is 1672x941 with its calm sky on the left, its place on the right, and
// one footpath crossing the foot of it. Somebody in red is always a little way ahead.
import clients from './clients.webp';
import festivals from './festivals.webp';
import jobs from './jobs.webp';
import kino from './kino.webp';
import kompi from './kompi.webp';
import kruk from './kruk.webp';
import mail from './mail.webp';
import packages from './packages.webp';
import shop from './shop.webp';
import studio from './studio.webp';
import summit from './summit.webp';
import templates from './templates.webp';
import valley from './valley.webp';
import small from './valley-small.webp';
import type { Rest } from './frames';

export type Scene = {
	art: string;
	small?: string;
	/** The colour at the very top of the picture: what stands behind the bar. */
	sky: string;
	/** The picture at 24px, shown until the real one is in. */
	tiny: string;
	/** Where the footpath runs: its height from the top at 0, 1/4, 1/2, 3/4 and the whole width. */
	road: [number, number, number, number, number];
	/** Dark enough for light text: every sky but the raven's. */
	night?: true;
	/** Little light falls on Zaur himself. */
	late?: true;
	/** What goes on here (Place.svelte). */
	has?: 'flag' | 'lamp' | 'letterbox' | 'board' | 'sets' | 'raven' | 'film' | 'camp' | 'mast';
	/** What Zaur does when he has stood here a while. */
	rest?: Rest;
};

/** The path's height at u of the picture's width; past its edges the picture is mirrored. */
export function pathAt({ road }: Scene, u: number) {
	const at = Math.min(1, Math.max(0, u < 0 ? -u : u > 1 ? 2 - u : u)) * 4;
	const i = Math.min(3, Math.floor(at));
	return road[i] + (road[i + 1] - road[i]) * (at - i);
}

export const scenes = {
	valley: {
		art: valley,
		small,
		sky: '#10464b',
		tiny: 'data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAABwBACdASoYAA4APrVMnkmnJKKhMAgA4BaJagCdMoRwAIJH95FvF6xNusDjUAD++9wzHDwVyNbqAXfs8RdP3zc7lLw2IwzqiVRBL8YomtaTW457zW6SxaFRyUEquaH+5rcMhi2Rw8BXU3GaPrBd1+kWK160WxmV7Bc3J7aSO0dvh3M5vTSAAB9xIjw5JH9xaVCUYvxwAAA=',
		road: [0.964, 0.943, 0.905, 0.875, 0.837],
		night: true,
		has: 'flag'
	},
	studio: {
		art: studio,
		sky: '#084742',
		tiny: 'data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAAAQBACdASoYAA4APrVOn0onJCKhsAgA4BaJbACdAGlf4bBwsvNEbUS4kAD++9xA9qTl423KUygvz5LdsA7daomZ2HAtzxYbsZDS3U+WT7bN+Rh7ig+vbrv+Rt2bQc9JuTJpCIGeKmhzAcpui2Mt2YzCegUrCdQP7eTFVa86N+5XSEgAAAA=',
		road: [0.943, 0.918, 0.889, 0.857, 0.823],
		night: true,
		rest: 'sit'
	},
	shop: {
		art: shop,
		sky: '#0a4a42',
		tiny: 'data:image/webp;base64,UklGRrAAAABXRUJQVlA4IKQAAADQBACdASoYAA4APrVKnkmnJCKhMAgA4BaJbACdMoKCBb/4LwOq1Hy/Et4hLJvY4AD++9qR3jTcze4Tfaw19Cu1xfI+G51tvFJng9QZi9YTUWuvnIui6oRxY9p8bIet3v8wJ/4tev4vz6gGHiip3LclfdDAjkMh7uHXj9WrhhEghd/7jtz1a5wqKdwtXzuEUM4PrFq6m+W3py5HQ0lb4BVA+PqAAA==',
		road: [0.968, 0.946, 0.914, 0.887, 0.862],
		night: true,
		has: 'lamp',
		rest: 'look_up'
	},
	mail: {
		art: mail,
		sky: '#031a1d',
		tiny: 'data:image/webp;base64,UklGRpwAAABXRUJQVlA4IJAAAAAwBACdASoYAA4APrVKoUqnJCMhsAgA4BaJQBOgDSwtXYvqIwaWPXVl1gAA/v6H3o03fSjryIO3sH3JwaWz9f3h6yPV5E0jEOPDX+xaMquwSUVozkwGzBvqYHsP2eeUIVyY/5WwPBH83uzGUpvr3o77ep3mNoACmUgnQpn3bciYnYsxAC3HcVZrX8jDdIT3AAA=',
		road: [0.978, 0.952, 0.93, 0.9, 0.859],
		night: true,
		late: true,
		has: 'letterbox',
		rest: 'sleep'
	},
	jobs: {
		art: jobs,
		sky: '#0e414f',
		tiny: 'data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAACQBACdASoYAA4APrVKn0onJCKhsAgA4BaJbACdMoRwAIJG+2OzxQs5elQBcwAA/vvajyfDTCYeS32bDOE/ThLlIfQXuDNZMgm6Gbp91jCWToBuupE4/8Bo5nczj1+/ktdqzComdOQ0ANVQdA/iYDKATuFfR8VzqpaddmRR2TB97ywHrbJ1cHQ/HhDnaAAA',
		road: [0.955, 0.932, 0.91, 0.885, 0.862],
		night: true,
		has: 'board',
		rest: 'look_up'
	},
	kompi: {
		art: kompi,
		sky: '#094646',
		tiny: 'data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAABwBACdASoYAA4APrVKoUmnJCOhMAgA4BaJaACdMoMYAEmi6g5IYCgnsrtWsAD+7oEGRbgcW8duLM82za7D8kkehSh7ihzQsTbvrxznF3KkquO62rayNDuiHei+0Yo9gm6Sk5UW20WnB71nV9OkFHv1xs/Fj4BQl5sby3VocFVhyNdLSf6IAEc+aqp2Cx4Y9YpK1ylRf1M4MJD2GYje49FpAAA=',
		road: [0.93, 0.91, 0.884, 0.857, 0.826],
		night: true,
		has: 'sets'
	},
	kruk: {
		art: kruk,
		sky: '#d4c18a',
		tiny: 'data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAAAQBACdASoYAA4APrVKnkonJCKhsAgA4BaJYgCdACHe77fpuu5qAWusAAD+6nPV+NPnRBei3dE+gQykU1wZlxtTR6PiLS3nb41WTGHU3vzrr/qqQtnt/OjxuCprZiNfcPup9XGyFz+No3MqoDUgnwBmQhLrxWD4Qr0AAA==',
		road: [0.99, 0.956, 0.92, 0.886, 0.849],
		has: 'raven',
		rest: 'look_up'
	},
	kino: {
		art: kino,
		sky: '#17343f',
		tiny: 'data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAACQBACdASoYAA4APrVWoUsnJSMhsAgA4BaJZgCdMoA/fvGMNqNmF1iso89G3gAA/vt37X2Utlyr6j7zfjo8PAolEKvOQEoXeKHWgnt+xIWJ80mkfJj1ln4ZBPMdojyHowN9AAR3DzQg5YLGYu+0c3wf2Z7242GzDvdmazDXY8jKzsNmVlYAguAssp0LaL3nBNkKj1KoQAA=',
		road: [0.959, 0.943, 0.916, 0.891, 0.868],
		night: true,
		late: true,
		has: 'film',
		rest: 'sit'
	},
	festivals: {
		art: festivals,
		sky: '#022927',
		tiny: 'data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAAAwBACdASoYAA4APrVInkmnJCKhMAgA4BaJZgCdMoAKRq/WB+PG4fMyvwAA/v5IS5dExJ0mXhGlvWrkLMIBIjHaFjAgeSbI3C0BWRgK7V90CAjyxLcGbIZpMTb8eH+OZ04zEu8Aov944l29F1SvY/RmFP8xqb+nBC3UOfjhbdItsTGJtVnehQesBnWDEFXPsQAAAA==',
		road: [0.961, 0.927, 0.893, 0.863, 0.836],
		night: true,
		late: true,
		has: 'camp',
		rest: 'sit'
	},
	summit: {
		art: summit,
		sky: '#164241',
		tiny: 'data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADQAwCdASoYAA4APrUwqVCnIiSjGADgFoloAJ0AId/is8ekWv4yI3YA/u6A6iBpYogwyet35WDdoPXxHsK4Tncsmi0Lgr7a7r6Fm/aPeiQFQy0iPODqNzH5726gOXC7Z2qUlh+tfL6FqZ1bSaw/80ao0ePLcAsDCwnCKSWSf1uynuLhfzSSAAAA',
		road: [0.984, 0.95, 0.914, 0.878, 0.839],
		night: true,
		has: 'mast',
		rest: 'sit'
	},
	packages: {
		art: packages,
		sky: '#0d4847',
		tiny: 'data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAAAwBACdASoYAA4ALoVarVaipycnBwCES1AE6ZQYwcKsCza93PsRXNjMMnwA/vVtJbnarRNncl9T3IURuFOwmjwXdjz2wjN1SST9NEf+vrC4AWAccqPuRbJBAMVntM4EQNg6y//CXAl/neiR/Q8HEEqxuKJrkzZDau6ka4xi94Z9qovFf/6AAA==',
		road: [0.963, 0.941, 0.916, 0.889, 0.866],
		night: true,
		rest: 'look_up'
	},
	clients: {
		art: clients,
		sky: '#124a49',
		tiny: 'data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAAAwBACdASoYAA4ALoVarVaipycnBwCES2AE6ZQjwfQAOrXxQpYL838Oz1gA/vQhByxs3R5ecGR0cFo5ExcyGvEg7TJkraKjIJot4lT6E2e4ShdPJxt/8wqITW9TTJZEDQduNrUIRvp+vjSYD7sTsOoxQwbwehAm9U5MYyIV6nXQ0KwAAAA=',
		road: [0.976, 0.931, 0.901, 0.87, 0.838],
		night: true,
		rest: 'sit'
	},
	templates: {
		art: templates,
		sky: '#0e4547',
		tiny: 'data:image/webp;base64,UklGRqYAAABXRUJQVlA4IJoAAACQBACdASoYAA4APrVWoUsnJSMhsAgA4BaJaACdMoMYLJeA42s4LRxBjXsx1gAA/u6CyC/uk4ne9rrUQMZyi9qvANJjzGhyfbEe9C7le0HQpj48BzaFOKt63cycTFwtEioBVamNISORC+Mfg7CDNGKL/3cAWdFuCXYV/Z2B9tEf7HfHjRBkwO38yi6Iv37GasVdOJn8EYOx8AAA',
		road: [0.979, 0.941, 0.906, 0.872, 0.836],
		night: true,
		rest: 'look_up'
	}
} satisfies Record<string, Scene>;
