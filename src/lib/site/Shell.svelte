<script lang="ts">
	// What every page stands in: the bar, the search over everything, a scanned ticket,
	// the closing address. It also keeps old links working (lib/moved).
	import { intlLocale } from '@nomideusz/svelte-i18n';
	import { onMount, type Snippet } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { catalog, to } from '#lib/catalog';
	import type { Entry } from '#lib/find';
	import { i18n } from '#lib/i18n';
	import { pageOf } from '#lib/moved';
	import Palette from '#lib/Palette.svelte';
	import { decodeTicket, ticketHash, type Ticket } from '#lib/ticket';
	import TicketView from '#lib/TicketView.svelte';
	import Bar from './Bar.svelte';
	import Foot from './Foot.svelte';

	let { children }: { children: Snippet } = $props();

	const path = $derived(page.route.id ?? '/');
	// A wrong address has no route, and is not the start either.
	const home = $derived(path === '/' && !page.error);
	// Words only: which packages a product uses is read by the pages that show it.
	const { work, products, pkgs, websites } = catalog();

	const entries: Entry[] = [
		...products.map((w): Entry => ({ kind: 'product', name: w.name, text: w.what, href: `${to('/')}#${w.id}` })),
		...work
			.filter((w) => w.wip)
			.map((w): Entry => ({ kind: 'product', name: w.name, text: w.what, href: `${to('/clients')}#${w.id}` })),
		...pkgs.map((p): Entry => ({ kind: 'package', name: p.id, text: p.desc, href: `${to('/packages')}#pkg-${p.id}` })),
		...websites.map((w): Entry => ({
			kind: 'site',
			name: w.name,
			text: w.desc,
			href: `${to(w.live ? '/packages' : '/clients')}#${w.id}`
		}))
	];

	// A scanned ticket: the phone opens this page with the booking in its address.
	let ticket = $state<Ticket | null>(null);
	const closeTicket = () => {
		ticket = null;
		history.replaceState(null, '', location.pathname + location.search);
		const machine = document.getElementById('machine');
		if (machine) machine.scrollIntoView();
		else location.assign(`${to('/packages')}#machine`);
	};
	$effect(() => {
		document.documentElement.style.overflow = ticket ? 'hidden' : '';
	});

	// Follows the hash to a ticket, to a page a part has moved to, or into a shut fold or sheet.
	const follow = (id = location.hash.slice(1)) => {
		ticket = `#${id}`.startsWith(ticketHash) ? decodeTicket(id.slice(ticketHash.length - 1)) : null;
		if (!id || ticket) return;
		// A product's old #details- fold is its sheet now.
		const el = document.getElementById(id) ?? document.getElementById(id.replace(/^details-/, 'how-'));
		if (!el) {
			const page = path === '/' && pageOf(id);
			if (page) location.replace(`${to(page)}#${id}`);
			return;
		}
		const sheet = el.closest('dialog');
		if (sheet && !sheet.open) {
			const stop = document.getElementById(sheet.id.replace(/^how-/, ''));
			stop?.scrollIntoView({ behavior: 'instant' });
			sheet.showModal();
		}
		const fold = el.closest('details');
		if (fold && !fold.open) {
			fold.open = true;
			el.scrollIntoView();
		}
	};
	onMount(() => {
		const onhash = () => {
			for (const sheet of document.querySelectorAll<HTMLDialogElement>('dialog[id^="how-"][open]')) if (`#${sheet.id}` !== location.hash) sheet.close();
			follow();
		};
		// A click on the link of a fold closed since the hash was set changes no hash.
		const onclick = (e: MouseEvent) => {
			const id = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute('href')?.slice(1);
			if (id) follow(id);
		};
		addEventListener('hashchange', onhash);
		addEventListener('click', onclick);
		return () => {
			removeEventListener('hashchange', onhash);
			removeEventListener('click', onclick);
		};
	});
	afterNavigate(({ shallow }) => {
		if (!shallow) follow();
	});
</script>

<Bar {path} {home} {products} />
{@render children()}
<Palette {entries} locale={intlLocale(i18n.locale)} />
{#if ticket}<TicketView {ticket} locale={intlLocale(i18n.locale)} onclose={closeTicket} />{/if}
<Foot {path} {home} />
