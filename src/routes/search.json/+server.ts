import { json } from '@sveltejs/kit';
import { gather } from '#lib/server/gather';

// The templates as the search in the bar lists them: fetched when it first opens, so
// no page carries almost three hundred rows it doesn't show.
export const prerender = true;

export async function GET({ fetch }) {
	const { templates } = await gather(fetch);
	return json(templates.flatMap((g) => g.items.map((tp) => ({ name: tp.name, desc: tp.desc, slug: tp.slug }))));
}
