# SAE Audio Devices: app scaffolding

> **Changed 2026-12-10:** media no longer goes to R2. R2 needs a payment method on the account, which the owner does not want, so the AVIF and the audio are committed under `public/media/` and served as the Worker's static assets (docs/adr/0001). Every R2, bucket, upload and `MEDIA_URL` mention below is superseded by that ADR.

## Intent

SAE Audio Devices is Sergio's boutique valve-amp and cabinet workshop. The site
is a showcase with no cart: models, build photos, demo videos, and contact by
link. This change ships an **empty home page** on top of the **complete app
scaffolding**, so every later page (product pages, menus, galleries) only adds
content and does not have to set up tooling, deploys or media.

The setup mirrors `../allonfire` (same libraries, same lint, test and
convention rules), reduced from a Turborepo monorepo to a **single Next.js
app**. Where allonfire's approach does not fit this stack (Cloudflare Workers,
SSG, R2), the stack below wins.

## Goals

- One Next.js 16 app deployed to Cloudflare Workers through OpenNext, on the
  Workers free plan.
- Every page pre-rendered (SSG) and served from the static-assets incremental
  cache. No KV, no Durable Objects, no D1, no R2 incremental cache.
- Italian and English, Italian the default.
- Light and dark themes following the system, with a palette taken from
  Amplified Nation.
- A media pipeline that works end to end before any product page exists:
  - photos become fixed-width AVIF files with versioned names, are uploaded to
    R2 and are shown through `next/image` with a custom loader;
  - audio files are uploaded to R2 with versioned names;
  - YouTube embeds use a privacy-friendly player with a thumbnail from R2.
- Every app-level feature allonfire's apps have, ported the same way
  (amended 2026-12-10, plan Phase 4): error and not-found notices, the layout
  document, images drawn from code at build (icons, logo files, share cards,
  iOS launch screens), the web app manifest, a service worker with an Offline
  page and an offline banner, and the head, PWA and safe-area e2e suites.
- CI on pull requests, staging deploys from `test`, production deploys from
  `prod`.
- Cost €0. The €10/year domain comes in a later plan.

## Non-goals

- Product pages, the dropdown menu (Amplificatori / Cabinet), galleries, copy.
  These come in later plans.
- An audio player of any kind (A/B or otherwise). Audio is only stored.
- Audio transcoding or loudness matching. Files are uploaded as given.
- Removing photo backgrounds (the brief asks whether it is possible). That is a
  separate question for later.
- The domain `sae-audio.it`, DNS, `media.sae-audio.it`, and Email Routing for
  `info@sae-audio.it`. They come in a later plan. Until then the site runs on
  `*.workers.dev` and media on the bucket's `*.r2.dev` URL.
- Forms, Server Actions, a database, auth, an API. Server Actions stay
  available in the framework but nothing uses them yet.
- The PWA install hint (the user chose a PWA without it, 2026-12-10).

## Anti-goals

- Anything that needs a paid Cloudflare plan or a paid service.
- A Worker bundle over 3 MiB gzipped (the free plan rejects it).
- Original photos committed to git. The repo holds code and site graphics only.

## Constraints

- Workers free plan: 3 MiB gzipped Worker, 100k requests a day.
- `@opennextjs/cloudflare` does not support `export const runtime = "edge"`.
  Node middleware (`proxy.ts`) is experimental, supported since 1.20.3, so the
  adapter is pinned at `>=1.20.3`.
- `.it` domains cannot be bought through Cloudflare Registrar (relevant to the
  later domain plan only).
- The repo lives on an exFAT drive: macOS writes `._*` sidecar files. allonfire
  deletes them under `.next` before `dev` and `build`, and ignores them in
  jscpd, oxlint and the vitest excludes. Keep those workarounds.
- The repo is already governed by `/iso-init-repo`: the `dev → test → prod`
  cascade, a pre-push guard refusing direct pushes,
  `.github/workflows/ci-branch-gate.yml`. Today the guard and the graphify
  hooks sit in `.githooks/`, but `core.hooksPath` is unset, so none of them
  runs.

## Approaches

### Language routing (decided by the user)

- **A. `proxy.ts` with next-intl `localePrefix: "as-needed"`**, as allonfire
  does (`/` Italian, `/en/...` English). Clean URLs, same code as allonfire.
  But it depends on OpenNext's experimental Node-middleware support and runs
  code on every request.
- **B. No proxy, `localePrefix: "always"`** (`/it/...`, `/en/...`), with `/`
  sent to `/it` by a permanent redirect in `next.config.ts`. Fully static, no
  experimental feature. The Italian URLs carry `/it`, and the browser language
  is not detected.
- **C. `middleware.ts`**: the name is deprecated in Next 16. Discarded.

**Chosen: A** (the user reversed an initial pick of B). It keeps allonfire's
structure and clean Italian URLs. **Fallback:** if the experimental proxy
breaks on Workers, switch to B: drop `proxy.ts`, set `localePrefix: "always"`
and add the `/` → `/it` redirect. Pages and translations stay as they are, so
the switch touches only routing. Alternate-language links (`hreflang`) go into
metadata and the sitemap either way.

### Media index (builder's call, stated to the user)

- **Committed manifest** (chosen): the image script writes a JSON manifest
  (product → images → hash, widths, intrinsic size). Pages import it at build
  time, so a build makes no R2 calls.
- Manifest stored in R2 and fetched at build: an extra network dependency for
  every build. Rejected.
- No manifest, deterministic names: content-hashed names cannot be guessed.
  Rejected.

## Decisions

### Repository

- `assets-sergio/` stays on disk as the image script's default input but is
  **gitignored** and removed from the index (`git rm -r --cached`). Its
  `brief.md` moves to `docs/brief.md` so the client brief stays versioned.
  `../sae-audio-devices-originals/` is a full backup and is not touched.
- Package manager pnpm, Node 24 through volta and `engines`. The versions are
  the same as allonfire's root `package.json`.
- Versioning: `/iso-push` seeds and bumps the root `VERSION` and syncs
  `package.json` itself. No `.iso/release-hook` is needed for a single
  package.
- Decisions recorded as ADRs:
  - `docs/adr/0001-media-pipeline.md`
  - `docs/adr/0002-language-routing-through-proxy.md`
  - `docs/adr/0003-git-hooks-in-husky.md`
  - `docs/adr/0004-static-only-on-workers-free.md`

  The glossary is `CONTEXT.md`.

### App

- Next.js `^16.3.6`, React `^19.3.0`, TypeScript `~6.0.3`, React Compiler on,
  `typedRoutes` on, `poweredByHeader: false`.
- allonfire's `AOFCreateNextConfig` is inlined as plain `next.config.ts`. It
  keeps the security headers and `X-Robots-Tag: noindex` when unindexed. It
  drops these allonfire-only options:
  - `output: "standalone"` (OpenNext builds its own output);
  - the tailnet `allowedDevOrigins`;
  - the PWA and `/sw.js` header;
  - `transpilePackages`;
  - the `maximumDiskCacheSize` workaround (there is no optimizer).
- `cacheComponents` is not enabled. Every page is SSG through
  `generateStaticParams`, so there is nothing to stream.
- `images: { loader: "custom", loaderFile }`, with `deviceSizes`/`imageSizes`
  restricted to the fixed widths. Next.js then only asks for widths that exist.
- OpenNext config: `staticAssetsIncrementalCache` with
  `enableCacheInterception: true`. `wrangler.jsonc` has a top-level production
  Worker and an `env.staging` Worker. Both are on `workers.dev` for now.
- Environment: `@t3-oss/env-nextjs` with zod. The public values are:
  - the site URL;
  - the media base URL (the r2.dev URL now, `https://media.sae-audio.it` later);
  - the indexing flag (staging is unindexed, production is indexed).

### Languages

- next-intl, locales `["it", "en"]`, default `it`, `localePrefix: "as-needed"`:
  `/` is Italian and `/en/...` is English. The browser language is detected on
  the first visit.
- `src/proxy.ts` runs `createMiddleware(routing)` from `next-intl/middleware`.
  It uses allonfire's matcher, which is a string literal, minus the `offline`,
  `_vercel` and `twitter-image` parts (this site has none of those routes).
  It is covered by a unit test, as in allonfire.
- Translations live in `src/features/i18n/translations/{it,en}.json`. Italian
  is the source for `i18n-check`. This is the reverse of allonfire, where
  English is the source.
- `src/app/[locale]/layout.tsx` uses `generateStaticParams` over the locales
  and calls `setRequestLocale` so the pages stay static.
- A catch-all `[locale]/[...rest]` route serves the localized 404, and
  allonfire's `AOFWithLocalizedNotFound` rewrite is inlined into
  `next.config.ts`.

### Look

- Tailwind v4, shadcn (`base-nova`, as allonfire), next-themes with
  `attribute="class"`, `defaultTheme="system"`. There is no theme toggle yet;
  it comes with the header.
- One `theme.css` with `:root` (light) and `.dark` tokens, exposed through
  `@theme inline`, as allonfire's `packages/design` does.
- Dark palette from Amplified Nation:
  - background `#0D0D0D`;
  - surface `#282828`;
  - text `#FFFFFF`;
  - muted `#8C8C8C`;
  - accent `#E64F47`.
- The light palette is derived from the same red and greys. The builder picks
  the light values, and both palettes must pass WCAG AA contrast.
- Fonts: Russo One for headings and Poppins for text, both OFL. They are
  self-hosted as woff2 through the Fontsource packages (`@fontsource/*`), whose
  CSS carries the `@font-face` rules. The bundler serves the files, and there
  is no `next/font`. This differs from allonfire, which hand-writes
  `@font-face` over committed files; the packages do the same job with no
  files to maintain (builder's call).
- The `tailwind:canonicalize` script is ported from allonfire's core package
  into `scripts/`.

### Home page

- Empty: the SAE logo, one translated line, and a footer with the links. The
  footer has three contact links (`mailto:`, `https://wa.me/<number>`, and
  Instagram `sae_audiodevices`) plus the Facebook page `SAEamplification` from
  the brief. All of these values sit in one constants object.
- For now the mailto address is the Hotmail address from the brief. The
  WhatsApp number is a placeholder constant that must be replaced before the
  first production deploy; `docs/guides/deployment.md` lists it under
  **Before going live**.
- **Logo.** `assets-sergio/logo_SAE_Audio Devices.pdf` is single-colour vector
  art (`#231F20`, Illustrator). Page 1 is converted once
  (`pdftocairo -svg`) into a cleaned, committed SVG whose fills are set to
  `currentColor`, so it follows the theme. It is a site graphic, so it lives in
  the repo.
- **Favicon** (user's decision): the "SAE" letters only, without "AUDIO
  DEVICES". The full wordmark is about 3:1 and cannot be read at 16–32 px. The
  letters are white on a `#0D0D0D` square. It is shipped as `public/favicon.ico`
  (16/32/48), an SVG `app/icon.svg` and a 180 px `apple-icon.png`, all generated
  once from the SVG and committed.
- The page has metadata, `robots.ts`, `sitemap.ts` (both locales with
  alternates), `icon`, and a basic Open Graph image.

### Media pipeline

- **Images.** A `pnpm media:images` script, using sharp as a dev dependency:
  - It reads `assets-sergio/<FOLDER>/*` by default, and takes the input root as
    an argument. Each folder name becomes the Model slug (see `CONTEXT.md`):
    `BLUE DELUXE` → `blue-deluxe`, `2x12` → `2x12`. Loose image files in the
    root go to a `misc` group (user's decision). Files that are not images
    (`.pdf`, `.docx`, `.md`) are skipped.
  - It writes AVIF (quality 64, as allonfire stores its pictures) at the fixed widths **480, 960, 1440, 1920**. It never
    upscales: a fixed width above the original is skipped. When the original is
    narrower than 1920, one more file is written at the original width. So
    every image's largest file is its real maximum.
  - Files are named `<product>/<stem>-<hash8>-<width>.avif`, with the hash taken
    from the source bytes, into a gitignored `.media/` folder.
  - It writes the manifest `src/features/media/constants/media-manifest.json`,
    which is committed.
- **Upload.** A `pnpm media:upload` script runs
  `wrangler r2 object put --remote` per file, with
  `Cache-Control: public, max-age=31536000, immutable` and the right
  content type. Names that are already listed in the manifest as uploaded are
  skipped.
- **One R2 bucket** serves staging and production (builder's call). Every name
  is content-hashed and immutable, so the two environments cannot clash. One
  bucket means one upload, one "uploaded" flag in the manifest, and one media
  URL. The bucket name lives in `wrangler.jsonc` and in the upload script's
  constants.
- **Audio** (builder's call). A `pnpm media:audio` script reads the same
  layout as the images, `<root>/<FOLDER>/*.{m4a,aac}`, with the folder name as
  the product slug.
  - Files go to `<product>/audio/<stem>-<hash8>.<original extension>`. The
    extension is never renamed.
  - The content type follows the extension: `.m4a` → `audio/mp4`,
    `.aac` → `audio/aac`.
  - The cache headers are the same as for images. Each file is recorded under
    its product's `audio` list in the manifest. There is no transcoding.
- **Loader** (builder's call). The `src` the media component passes is
  `<product>/<stem>-<hash8>:<maxWidth>`. The loader is a pure function and does
  not import the manifest, so the manifest stays out of the client bundle.
  - It snaps the requested width up to the next fixed width.
  - It caps the result at `maxWidth`.
  - It returns `${MEDIA_URL}/<product>/<stem>-<hash8>-<width>.avif`.
  - Because the script always writes the `maxWidth` file, the URL always
    exists.
- **Components.**
  - A media image component takes a manifest key and renders `next/image` with
    the intrinsic size and the loader.
  - A YouTube component wraps `react-lite-youtube-embed` with `noCookie` and a
    custom thumbnail URL from R2.
  - Neither is used by the home page yet. Each knip ignore carries a `//`
    reason comment, per allonfire's knip rule.

### Tooling (as allonfire, flattened)

- **Lint and format:** Biome with the ultracite presets, plus allonfire's rule
  set and overrides. The monorepo-only `noRestrictedImports` override is
  dropped. oxlint runs `--type-aware` with `typescript/no-deprecated`.
- **Other checks:** knip, run twice (normal and `--production`), and jscpd.
- **Commits:** husky (`pre-commit` runs lint-staged then `pnpm check`;
  `commit-msg` runs commitlint, conventional with the scope required) and
  lint-staged.
- **Git hooks, as allonfire (user's decision).** Every hook lives in `.husky/`,
  and `core.hooksPath` becomes `.husky/_` through `prepare: husky`:
  - the `/iso-init-repo` branch-guard block moves from `.githooks/pre-push` to
    `.husky/pre-push`, and its markers are kept;
  - the graphify `post-commit` hook moves to `.husky/post-commit`, in
    allonfire's form;
  - `.githooks/` is deleted;
  - the `.gitignore` lines for `.githooks/post-*` are dropped.
- **TypeScript:** allonfire's `base.json` and `nextjs.json` are merged into the
  one `tsconfig.json`, with the path alias `@/*`.
- **Tests:** Vitest 4 with the `// @module-tag unit|integration` rule, browser
  tests through `@vitest/browser-playwright`, and Playwright e2e running
  against `opennextjs-cloudflare preview`.
- **Scripts:** `static`, `test`, `e2e`, `build` and `check` are plain pnpm
  scripts chained with `&&`. allonfire's stage runner exists to orchestrate
  turbo across many packages, and a single app does not need it.
- **Guides:** adapted copies of allonfire's `conventions.md`, `code-style.md`
  and `testing.md` go under `docs/guides/`, with monorepo-only rules removed.
  New rows are added to `AGENTS.md`'s guide table.

### CI and deploy

- `.github/workflows/ci.yml`, on pull requests to `dev`: `static`, `test`,
  `e2e` and `build` jobs.
- `.github/workflows/deploy.yml`:
  - a push to `test` runs `opennextjs-cloudflare deploy -- --env staging`;
  - a push to `prod` deploys production;
  - it needs the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- A manual, one-time Cloudflare setup is documented in
  `docs/guides/deployment.md`: create the R2 bucket, enable its r2.dev URL,
  create the API token, add the GitHub secrets.

## Left to the builder

- Exact light-theme token values (they must pass AA contrast).
- Version bumps within allonfire's ranges, and the exact `@opennextjs/cloudflare`
  and `wrangler` versions.
- The internal structure of the media scripts, as long as they keep the naming,
  widths, headers and manifest above.
- Which allonfire biome overrides still apply once there are no packages.
