# zaur.app

The walk with Zaur, npm demos and Railway template catalog. [Zaur Mail, Music and Register](https://github.com/nomideusz/zaur) and [Stats](https://github.com/nomideusz/zaur-stats) have separate repositories.

Use Node 24 and pnpm 10.32.1. Install with `pnpm install --frozen-lockfile`, then run `pnpm dev`, `pnpm test`, `pnpm check` or `pnpm build`. The build prerenders pages using Dispatcher, Railway, npm and GitHub's public search. GITHUB_TOKEN is optional: it only raises the search limit when the templates' sources are looked up. Which packages each product uses is read from its code by `pnpm usage`, which runs on a machine signed in to GitHub (`gh auth login`) and writes `src/lib/usage.json`; commit that file when it changes. Run `pnpm start` for the production server on port 4173, including calendar feeds and traffic statistics.

Pushes to main and manual Test and deploy runs build and test the site. The hourly template fingerprint and weekly capture workflows trigger the same deployment. External template jobs can send the railway-templates repository dispatch event to nomideusz/zaur-web.

The runner uploads a compressed release over SSH to Yoga with a pinned host key and a dedicated forced command. DEPLOY_HOST is a repository variable. DEPLOY_KEY and DEPLOY_HOST_KEY are Actions secrets. The host command in ops/install-release selects zaur-web, unpacks files as its restricted account and switches /srv/zaur-web/current after extraction. Compose checks /health and the command rolls back a failed start. The runtime reads the Search Console service account from /etc/zaur-web.env on Yoga. Traefik terminates TLS.

The look and the story of the home page are described in DESIGN.md, and so is the game hidden under it (“After dark”). `pnpm test` plays every game there is and fails if one can get stuck. A visitor's progress stays in their own browser, in localStorage under `zaur-walk`. The pictures on the home page were generated for this site; each has its prompt and origin beside it in a `.webp.json` file. The fonts in `src/lib/fonts` are Inter Tight (© 2022 The Inter Project Authors), Roboto Serif (© 2020 The Roboto Serif Project Authors) and Caveat (© 2014 The Caveat Project Authors, cut to the letters used), all under the [SIL Open Font License 1.1](https://openfontlicense.org).

Source history was split from apps/web at nomideusz/zaur commit 365ab5e9.
