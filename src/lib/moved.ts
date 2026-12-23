// The homepage once held everything, and links to its parts are out in the world. A
// hash that is no longer on the page it names leads to the page that has it now.
const packages = /^(sky|radiobartek|packages|pkg-.+|machine|keys|skills)$/;
const clients = /^(clients|shapes|wip|side|stats|thebest|tanialociara|pikastro|wibroakustyka|tutitutu|arteterapia|intertech|polaczenie|kurcz)$/;
const templates = /^(templates|dispatcher|tpl-.+)$/;

/** The page a part of the old homepage lives on now, or undefined where it never moved. */
export function pageOf(id: string): '/packages' | '/clients' | '/templates' | undefined {
	const at = id.replace(/^details-/, '');
	if (packages.test(at)) return '/packages';
	if (clients.test(at)) return '/clients';
	if (templates.test(at)) return '/templates';
}
