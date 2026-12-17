# Deployment

The site is a static Next.js build served by one Cloudflare Worker per
environment, on the free plan (ADR 0004). Media is committed under
`public/media/` and served by the same Worker as static assets (ADR 0001).
Nothing here costs money, and the account needs no payment method.

| Branch | GitHub environment | Worker | `SITE_INDEXING` |
|---|---|---|---|
| `test` | `test` | `sae-audio-devices-test` | `unindexed` |
| `prod` | `prod` | `sae-audio-devices` | `indexed` |

`.github/workflows/deploy.yml` runs on every push to `test` or `prod`, and by
hand from either branch. It runs `pnpm build:worker`, which fails before any
upload when the Worker is over 3 MiB gzipped, then `pnpm deploy:<branch>`
(`deploy:test` or `deploy:prod`): the branch, the GitHub environment and the
script share one name, as in allonfire. `.github/workflows/ci.yml` runs the same Worker build
on every PR to `dev`, so a PR that would break the limit is red before it
lands.

The Worker reads `SITE_URL`, `SITE_INDEXING` and
`NEXT_PUBLIC_BOT_CHECK_SITE_KEY` at runtime only from `.env` files that OpenNext
bakes in at build (`next-env.mjs`), never from the job's own env. So
`.github/actions/setup` writes them to `.env.production.local` whenever the job
sets `SITE_URL`; without it every page rendered on request, such as a 404 or
Home after a form post, fails env validation with a 500. The bot check's secret,
`BOT_CHECK_SECRET_KEY`, is a Worker secret instead: set once per Worker, it
survives every deploy, and GitHub never holds it.

## One-time Cloudflare setup

Done by Iso, by hand. An agent never runs these.

1. `pnpm exec wrangler login`.
2. Create an API token with *Workers Scripts: Edit*.
3. Fill `env/.env.test` and `env/.env.production` from `env/.env.example`
   (see Secrets).
4. Create the GitHub environments `test` and `prod`, then push each file into
   its environment: the `CLOUDFLARE_*` keys as secrets, the `SITE_*` keys as
   variables.
   - `SITE_URL`: the `workers.dev` URL on `test`, `https://sae-audio.it` on `prod`;
   - `SITE_INDEXING`: `unindexed` on `test`, `indexed` on `prod`;
   - `NEXT_PUBLIC_BOT_CHECK_SITE_KEY`: the bot check's site key (step 5).
5. In the Cloudflare dashboard, add a Turnstile widget (the bot check, free)
   for the domain and the test Worker's `workers.dev` host (The domain). Write
   its keys into both env files.
6. Push the bot check's secret into each Worker, once:
   `pnpm env:file wrangler-secret env/.env.<test|production> BOT_CHECK_SECRET_KEY <test|prod>`.

## Secrets

Every value GitHub holds has a local, git-ignored copy in
`env/.env.production` (`prod`) or `env/.env.test` (`test`), named as in
allonfire, in the shape of the tracked `env/.env.example`. The
files sit in `env/`, not the root, because Next loads a root `.env.test` or
`.env.production` on its own. Read them only through `pnpm env:file`
(`scripts/env/env-file.sh`: allonfire's `env:prod`, renamed because it reads
both files), which never prints a value:

- `keys <file>` lists the names; `check <file>` names each empty key (exit 1);
- `copy <file> <key>` puts a value on the clipboard;
- `gh-secret <file> <key> <env>` and `gh-var <file> <key> <env>` pipe a value
  into `gh secret set` or `gh variable set` for that environment;
- `wrangler-secret <file> <key> <env>` pipes a value into
  `wrangler secret put` on that environment's Worker.

Never `cat`, `grep` or open one. To rotate a value, change it in every file
that names it, then push it again with `gh-secret`, `gh-var` or, for a Worker
secret, `wrangler-secret`.

## Media

Originals stay out of git (`assets-sergio/`, gitignored). After adding or
changing photos or audio:

Every image `media:images` reads is published and stays in git history. A
photo that must not be public goes one folder deeper, in
`assets-sergio/<group>/unpublished/`, which no script publishes.

0. `pnpm media:cutout`, for a new front photo or hero layer: it removes the
   background with rembg (through `uvx`, nothing leaves the Mac) and writes the
   PNG beside the original, leaving one that exists alone. Look at every cut on
   a dark ground before publishing it.
   Two were also masked by hand, which a new cut loses
   (`docs/design/ai-prompts.md`): back up the cuts, not only the photos.
1. `pnpm media:images`: AVIF at the fixed widths in `public/media/`, a blur
   placeholder, and the manifest rewritten. The old AVIF are deleted once every
   new one is written, so a removed photo leaves no file behind and a failed run
   deletes nothing.
2. `pnpm media:audio [dir]`: audio files copied as they are to
   `public/media/<group>/audio/`.
3. Commit `public/media/` and `src/features/media/constants/media-manifest.json`
   together (ADR 0001). The next deploy publishes them.

File names carry a content hash and are served with a one-year immutable
`Cache-Control`, so a changed photo is a new file and no cache shows the old
one. A Worker version holds at most 20,000 static files of 25 MiB each.

## Caching

- `public/_headers` sets the static asset headers the Worker serves. The
  service worker, `/sw.js`, is `no-cache`, so a new build's worker reaches the
  browser on the next visit; `/media/*` is kept a year. `next.config.ts` sets
  the same headers under `next start`.
- Next's hashed files under `/_next/static/` are immutable by default.

## The domain

`sae-audio.it` is Sergio's: registered at Dynadot (moved from Tophost on
2026-12-17, renewed there by hand each December), its DNS on Cloudflare
(nameservers `beau` and `tara.ns.cloudflare.com`). Tophost holds nothing any
more: its old WordPress, mailboxes and records were dropped, and its hosting
plan is left to lapse in August 2027.

- **Site:** the prod Worker answers on `sae-audio.it` through a Custom Domain,
  made once in the dashboard (Workers, `sae-audio-devices`, Domains & Routes)
  and repeated in `wrangler.jsonc` `routes`. A deploy that only repeats it
  needs no *Workers Routes* permission, so the CI token keeps *Workers Scripts:
  Edit*; changing the domain needs *Zone > Workers Routes > Write* too.
  `routes` is inherited by `env.test`, which sets it empty and keeps
  `workers_dev`. `www.sae-audio.it` redirects to it (a Redirect Rule).
  `SITE_URL` on `prod` is `https://sae-audio.it`.
- **Form mail:** each Worker binds `EMAIL` (`send_email`), restricted to one
  address that its `MAIL_TO` var repeats (`wrangler.jsonc`; a unit test keeps
  the two equal): Sergio's hotmail on prod, the builder's own mailbox on test,
  so a test Message never reaches Sergio. Each is a destination verified in
  Email Routing (its owner clicked the link once; the account's own address
  needs no click). `sae-audio.it` is onboarded in Email Sending (2026-12-17),
  which added `cf-bounce` MX and SPF, its DKIM key and `_dmarc`
  (`p=reject`). Without it a send took Email Routing's legacy path: the
  binding answered fine and Outlook never delivered the mail. Email Sending
  shows each send's delivery and bounces.
- **`info@`:** Email Routing forwards it to Sergio's hotmail.
- **Bot check:** one Turnstile widget, "sae-audio.it contact form", for
  `sae-audio.it` and the test Worker's `workers.dev` host; its keys are in both
  env files, the site key in each GitHub environment, the secret in each
  Worker.
- **Rate limit:** the zone's one free rate limiting rule (Security rules,
  "Message form: 5 sends per 10 s per IP"): URI path equals `/api/message`,
  more than 5 requests in 10 s from one IP is blocked for 10 s. The Free plan
  fixes both 10 s values, counts per IP and matches on the path only, so every
  post counts, whatever it answers: sent, failed, refused by the bot check or
  by the server's own checks. A field the browser refuses posts nothing and
  counts nothing. A blocked post gets a 429 before the Worker runs, which the
  form shows as the failed toast, the text kept. It spares the Worker's
  requests from a flood; the bot check is what keeps spam out of the mailbox.
  It covers `sae-audio.it` only: the test Worker on `workers.dev` is outside
  the zone.

Before the zone is active on Cloudflare every Message ends in the error toast
(`docs/adr/0005`). After any change here, deploy to `test` and send one
Message from it.

## If the proxy breaks on Workers

Follow the fallback in `docs/adr/0002-language-routing-through-proxy.md`.
