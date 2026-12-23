import { gather } from '#lib/server/gather';

export async function load({ fetch }) {
	const { live, uses } = await gather(fetch);
	return { live, uses };
}
