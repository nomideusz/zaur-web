// See https://svelte.dev/docs/kit/types#app.d.ts
/// <reference types="@nomideusz/svelte-geometrize/client" />
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** The product whose sheet was opened from the page, so Back closes it. */
			sheet?: string;
			/** A step off the trail, at the same address and scroll position. */
			room?: string;
		}
		// interface Platform {}
	}
}

export {};
