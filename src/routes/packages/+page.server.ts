import type { PageServerLoad } from './$types';
import { versions } from '#lib/server/gather';

export const load = (async ({ fetch }) => ({ versions: await versions(fetch) })) satisfies PageServerLoad;
