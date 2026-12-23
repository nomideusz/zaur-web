import type { PageServerLoad } from './$types';
import { live } from '#lib/server/gather';

export const load = (async ({ fetch }) => ({ live: await live(fetch) })) satisfies PageServerLoad;
