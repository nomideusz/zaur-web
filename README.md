# zaur.app

The portfolio: eight products as playable toys on the homepage, with the npm demos, the client sites and the Railway template catalog on their own pages. [Zaur Mail, Music and Register](https://github.com/nomideusz/zaur) and [Stats](https://github.com/nomideusz/zaur-stats) have separate repositories.

Use Node 24 and pnpm 10.32.1. Install with `pnpm install --frozen-lockfile`, then run `pnpm dev`, `pnpm test`, `pnpm check` or `pnpm build`. The build prerenders pages using Dispatcher, Railway, npm and GitHub. Products in private repositories retain their curated package lists when the build token cannot read them. `python3 scripts/kompi-points.py` reads Kompi's drop-off points again for its toy. Run `pnpm start` for the production server on port 4173, including calendar feeds and traffic statistics.

Pushes to main and manual Test and deploy runs build and test the site. The hourly template fingerprint and weekly capture workflows trigger the same deployment. External template jobs can send the railway-templates repository dispatch event to nomideusz/zaur-web.

The runner uploads a compressed release over SSH to Yoga with a pinned host key and a dedicated forced command. DEPLOY_HOST is a repository variable. DEPLOY_KEY and DEPLOY_HOST_KEY are Actions secrets. The host command in ops/install-release selects zaur-web, unpacks files as its restricted account and switches /srv/zaur-web/current after extraction. Compose checks /health and the command rolls back a failed start. The runtime reads the Search Console service account from /etc/zaur-web.env on Yoga. Traefik terminates TLS.

Source history was split from apps/web at nomideusz/zaur commit 365ab5e9.
