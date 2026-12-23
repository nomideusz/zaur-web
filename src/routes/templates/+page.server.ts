import type { PageServerLoad } from './$types';
import { templates } from '#lib/server/gather';

export const load = (async ({ fetch }) => ({ templates: await templates(fetch) })) satisfies PageServerLoad;
