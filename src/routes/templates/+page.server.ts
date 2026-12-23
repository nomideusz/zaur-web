import { gather } from '#lib/server/gather';

export async function load({ fetch }) {
	const { templates } = await gather(fetch);
	return { templates };
}
