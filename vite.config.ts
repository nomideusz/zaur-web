import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { geometrize } from '@nomideusz/svelte-geometrize/vite';

// SvelteKit 3: configuration lives here, not in svelte.config.js (which is no longer read).
export default defineConfig({
	plugins: [
		// ?geometrize imports: the captures' triangle placeholders, fitted at build time.
		// The fits are committed (keyed by image content + options), so a clean Docker
		// build reuses them instead of spending a minute re-fitting unchanged captures.
		geometrize({ shapes: 60, cacheDir: fileURLToPath(new URL('./geometrize', import.meta.url)) }),
		sveltekit({
			// Fold small component styles into the HTML, leaving page styles cacheable.
			inlineStyleThreshold: 4096,
			// Fully static marketing site — prerendered to ./dist, served by static-server.mjs.
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				fallback: '404.html',
				// A .br and a .gz beside each text file, which static-server.mjs serves.
				precompress: true,
				strict: true
			}),
			// Every page once per language: English at the root, the rest under their prefix.
			prerender: { entries: ['*', ...(['/pl', '/de', '/fr', '/ua'] as const).flatMap((l) => [l, `${l}/packages`, `${l}/clients`, `${l}/templates`] as const)] },
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			}
		})
	]
});
