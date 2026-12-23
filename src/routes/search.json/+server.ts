import { json } from '@sveltejs/kit';
import { templates } from '#lib/server/gather';
import type { RequestHandler } from './$types';

// The templates as the search in the bar lists them: fetched when it first opens, so
// no page carries almost three hundred rows it doesn't show.
export const prerender = true;

export const GET = (async ({ fetch }) => {
	return json((await templates(fetch)).flatMap((g) => g.items.map((tp) => ({ name: tp.name, desc: tp.desc, slug: tp.slug }))));
}) satisfies RequestHandler;
