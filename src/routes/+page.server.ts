import { gather } from '#lib/server/gather';

export async function load({ fetch }) {
	const { versions, live, uses, medians } = await gather(fetch);
	return { versions, live, uses, medians };
}
