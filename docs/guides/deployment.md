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

The Worker reads `SITE_URL` and `SITE_INDEXING` at runtime only from `.env`
files that OpenNext bakes in at build (`next-env.mjs`), never from the job's
own env. So `.github/actions/setup` writes them to `.env.production.local`
whenever the job sets `SITE_URL`; without it every page rendered on request,
such as a 404, fails env validation with a 500.

## One-time Cloudflare setup

Done by Iso, by hand. An agent never runs these.

1. `pnpm exec wrangler login`.
2. Create an API token with *Workers Scripts: Edit*.
3. Fill `env/.env.test` and `env/.env.production` from `env/.env.example`
   (see Secrets).
4. Create the GitHub environments `test` and `prod`, then push each file into
   its environment: the `CLOUDFLARE_*` keys as secrets, the `SITE_*` keys as
   variables.
   - `SITE_URL`: the environment's `workers.dev` URL;
   - `SITE_INDEXING`: `unindexed` on `test`, `indexed` on `prod`.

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
  into `gh secret set` or `gh variable set` for that environment.

Never `cat`, `grep` or open one. To rotate a value, change it in every file
that names it, then push it again with `gh-secret`.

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

## Before going live

The domain `sae-audio.it` and Email Routing that
forwards `info@sae-audio.it` to Sergio's mailbox are a later plan (spec,
Non-goals). The contact form decided in `docs/adr/0005` waits for the same
domain. Until then the site runs on `*.workers.dev`. When the domain
arrives, only the `SITE_URL` variable changes; no code does.

## If the proxy breaks on Workers

Follow the fallback in `docs/adr/0002-language-routing-through-proxy.md`.
