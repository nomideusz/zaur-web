import { gather } from '#lib/server/gather';

export async function load({ fetch }) {
	const { versions, uses } = await gather(fetch);
	return { versions, uses };
}
