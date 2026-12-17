# SAE Audio Devices App Scaffolding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. **No step commits.** The user commits through `/iso-commit` after reviewing the changes. Every subagent prompt that explores code carries `AGENTS.md`'s graphify rule: use the graph before the first grep, search or source-file read.

**Goal:** Ship an empty, bilingual (it/en) home page on Cloudflare Workers, on top of the complete app scaffolding: allonfire's tooling and app shell (PWA included), a light/dark theme, an R2 media pipeline, CI and deploys.

**Status:** implemented (uncommitted) @ 2026-12-10T16:39:39Z

**Architecture:**
- A single Next.js 16 app, built by `@opennextjs/cloudflare` into a Worker.
- Every page is pre-rendered and served from the static-assets incremental cache. Language routing goes through next-intl in `src/proxy.ts`.
- Media is pre-sized offline:
  - local scripts turn originals into content-hashed AVIF and upload them to one R2 bucket;
  - a committed JSON manifest indexes the files;
  - a pure `next/image` loader builds their URLs.

**Tech Stack:**
- **Framework:** Next.js ^16.3.6, React ^19.3.0, TypeScript ~6.0.3, `@opennextjs/cloudflare` >=1.20.3, wrangler.
- **UI:** next-intl ^4.14.7, next-themes, Tailwind v4, shadcn (`base-nova`).
- **Validation:** zod ^4, `@t3-oss/env-nextjs`.
- **Media:** sharp (dev only), `react-lite-youtube-embed`.
- **Tooling:** biome 2.5.14 + ultracite 7.12.0, oxlint, knip, jscpd, husky, commitlint, lint-staged.
- **Tests:** vitest ^4.1, `@vitest/browser-playwright`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-app-scaffolding-design.md`.
Also read `CONTEXT.md` and `docs/adr/0001`–`0004`.

**Reference repo:** `/Volumes/Crucial-4T/repo/allonfire` (written `$AOF` below). Where a step says "port `$AOF/<path>`", copy that file and apply the listed edits only. In every port:
- `@allonfire/*` imports are replaced by local files;
- `AOF`/`aof` prefixes are dropped from names.

## Global Constraints

- pnpm `9.1.1` (`packageManager`), `engines` `{ node: ">=24.0.0", pnpm: ">=9.0.0" }`, `volta.node` `24.21.0`.
- Workers free plan: the deployed Worker must be ≤ 3 MiB **gzipped**. No KV, D1, Durable Objects, R2 incremental cache or queues (ADR 0004).
- No `export const runtime = "edge"` anywhere. No `middleware.ts`. Language routing lives only in `src/proxy.ts` (ADR 0002).
- Locales: `["it", "en"]`, default `it`, `localePrefix: "as-needed"`. Italian is the `i18n-check` source.
- Fixed image widths: `480, 960, 1440, 1920`. Plus the original width when the original is narrower than 1920. Never upscale (ADR 0001).
- Image object name: `<group>/<stem>-<hash8>-<width>.avif`. Audio object name: `<group>/audio/<stem>-<hash8>.<ext>`. `hash8` is the first 8 hex characters of the SHA-256 of the source bytes.
- `Cache-Control` on every R2 object: `public, max-age=31536000, immutable`, built from `UNIT`, never typed as a number.
- One R2 bucket: `sae-audio-media`. Workers: `sae-audio-devices` (production) and `sae-audio-devices-staging` (`env.staging`).
- Environment keys:
  - `SITE_URL`: absolute URL;
  - `SITE_INDEXING`: `"indexed" | "unindexed"`;
  - `NEXT_PUBLIC_MEDIA_URL`: absolute URL, no trailing slash.
- Palette (dark, from Amplified Nation): background `#0D0D0D`, surface `#282828`, text `#FFFFFF`, muted `#8C8C8C`, accent `#E64F47`. The light palette is derived from the same red and greys and must pass WCAG AA.
- Fonts: Russo One (headings) and Poppins (text), self-hosted, no `next/font`.
- Contacts:
  - mailto `info@sae-audio.it` (forwarded by Cloudflare Email Routing; was the Hotmail address until the docx, 2026-12-10);
  - Instagram `https://www.instagram.com/sae_audiodevices`;
  - Facebook `https://www.facebook.com/SAEamplification`;
  - WhatsApp `https://wa.me/393289231104` (Sergio's mobile, confirmed 2026-12-10).
- Glossary (`CONTEXT.md`): a folder of photos is a **Model**, and the manifest's key level is the **Group**: a Model's slug, or `misc` for photos of no Model.
- Constants follow `docs/guides/conventions.md` (written in Task 2): one nested object per owner, units inside groups, keys A to Z, types from zod.
- Test files start with `// @module-tag unit` or `// @module-tag integration`. Browser tests are `*.browser.test.tsx` and are `integration`. Vitest globals are on.
- Never `biome-ignore`. Every knip ignore carries a `//` reason comment.
- Every app-level feature of allonfire's apps is ported the same way (Phase 4); any difference is told to the user. The PWA has no install hint.
- **The Cloudflare account is never touched by the implementer.** No `wrangler login`, no `wrangler r2 bucket create`, no `media:upload` or `media:audio` against R2, no deploy, no GitHub secrets or environments. Those steps are done together with the user, after the plan, following `docs/guides/deployment.md`. Inside the plan, Cloudflare is used only through commands that need no account: `opennextjs-cloudflare build`, `preview`, and `wrangler deploy --dry-run`.

## Review Focus

1. **A photo narrower than some fixed widths** (`assets-sergio` has one at 696 px): only widths ≤ the original plus the original width exist, and the loader never asks for a missing file. Pinned in Task 10 (`planWidths`) and Task 12 (loader).
2. **macOS `._*` sidecar files** (this repo lives on exFAT): `._IMG_1324.JPG` looks like a JPEG by extension, but the scripts must skip it. Pinned in Task 10 (`listSources`).
3. **Upper-case extensions and messy names** (`IMG_1324.JPG`, `CAB 2x12 G12-65 open back (3).jpg`, `BLUE DELUXE/`) give stable lower-case slugs. Non-image files (`.pdf`, `.docx`, `.md`) are skipped. Pinned in Task 10.
4. **Re-running `media:images`** after an upload keeps `uploaded: true` for unchanged keys and drops keys whose source is gone, so nothing is uploaded twice. Pinned in Task 10 (`mergeManifest`).
5. **An unknown path** (`/xx/foo`, `/foo.png`) gets the localized 404 page with status 404, never Next's bare error shell. A mixed-case language (`/EN`) is redirected by the proxy to `/en`. An English browser is sent to `/en` on its first visit. Pinned in Task 6 (`e2e/routing.spec.ts`).

---

## Phase 1: Repository foundation

### Task 1: Keep originals out of git

**Files:**
- Modify: `.gitignore`
- Move: `assets-sergio/brief.md` → `docs/brief.md`
- Untrack: `assets-sergio/`

- [x] **Step 1: Move the brief and untrack the originals**

```bash
git mv assets-sergio/brief.md docs/brief.md
git rm -r --cached --quiet assets-sergio
```

- [x] **Step 2: Append to `.gitignore`**

Add these entries:
- `assets-sergio/`;
- `.media/`;
- `node_modules/`;
- `.next/`;
- `.open-next/`;
- `.wrangler/`;
- `.env*` with an exception for `!.env.example`;
- `.dev.vars`;
- `coverage/`;
- `.jscpd/`;
- `test-results/`;
- `playwright-report/`;
- `next-env.d.ts`;
- `cloudflare-env.d.ts`.

Keep the existing lines.

- [x] **Step 3: Verify**

Run: `git status --short assets-sergio docs/brief.md; ls assets-sergio | head -3`
Expected: the `assets-sergio` files show as deleted from the index only, `docs/brief.md` is staged as renamed, and the files are still on disk.

### Task 2: Guides and the agent index

**Files:**
- Create: `docs/guides/conventions.md`, `docs/guides/code-style.md`, `docs/guides/testing.md`
- Modify: `AGENTS.md` (guide table), `docs/guides/tooling.md`
- Port: `$AOF/docs/guides/{conventions,code-style,testing,tooling}.md`

The guides come first because every later task follows them (`AGENTS.md`: read the guide before touching an area). Paths they name that do not exist yet are created by later tasks.

- [x] **Step 1: Adapt the three guides**

Keep every rule that has no monorepo dependency:
- the Constants, Schemas, Fallbacks, Comments and Names sections;
- the compiler options and the TS/React/CSS rules;
- the test layers, `@module-tag`, browser and e2e.

Drop:
- the sections about `@allonfire/*` helpers (object, JSON, storage and URL helpers, `fillPath`, `REPO`);
- the Test database, fixtures, MSW and turbo text.

Replace allonfire paths with this repo's (`src/shared/constants/units.ts`, `src/shared/constants/http.ts`, `src/features/media/constants/media.ts`).

Keep these rules from the original guides, because later tasks depend on them:
- tests write statuses and headers through `HTTP` (this repo's `src/shared/constants/http.ts`), never as numbers or strings;
- a look is asserted from `getComputedStyle` against its token;
- a wrapper takes the wrapped component's props and spreads the rest;
- a deprecated API is fixed, never silenced.

Add one line to `testing.md`: "Media scripts' tests live in `scripts/media/tests/`. A test that runs sharp on a temporary folder is `unit`, as allonfire's image tests are."

Then add to `docs/guides/tooling.md` a `## knip and jscpd` section carrying allonfire's `tooling.md` rule: an accepted finding is an `ignoreIssues` entry for one file with only the issue types it has, and every entry has a `//` reason comment above it.

- [x] **Step 2: Add rows to the `AGENTS.md` guide table**

| When you work on | Read |
|---|---|
| any code | `docs/guides/conventions.md`, `docs/guides/code-style.md` |
| tests | `docs/guides/testing.md` |
| deploys, Cloudflare, media upload | `docs/guides/deployment.md` |

### Task 3: Package, TypeScript and static tooling

**Files:**
- Create: `package.json`, `tsconfig.json`, `biome.jsonc`, `.oxlintrc.json`, `knip.jsonc`, `.jscpd.json`, `.env.example`
- Port: `$AOF/biome.jsonc`, `$AOF/.oxlintrc.json`, `$AOF/knip.jsonc`, `$AOF/.jscpd.json`, `$AOF/packages/config/typescript/{base,nextjs}.json`

**Interfaces:**
- Produces: the scripts `static:lint`, `static:types`, `static:knip`, `static:knip-production`, `static:dupes`, `static:fix`. Later tasks add `static:i18n`, `static:tailwind`, `test`, `e2e`, `build`, `preview`, `deploy` and `check` to the same `package.json`.

- [x] **Step 1: Write `package.json`**

Fields:
- `name` `"sae-audio-devices"`, `version` `"0.0.0"`, `private: true`, `type: "module"`.
- `packageManager`, `engines` and `volta` as in Global Constraints.
- `commitlint` and `lint-staged` blocks copied from `$AOF/package.json`. In lint-staged, the first command becomes `pnpm tailwind:canonicalize` (Task 8 adds that script) and the biome line is unchanged.

Scripts:
- `prepare`: `husky`
- `dev`: `find .next -name '._*' -delete 2>/dev/null; next dev`
- `static:lint`: `ultracite check --error-on-warnings && oxlint --type-aware`
- `static:fix`: `ultracite fix`
- `static:types`: `next typegen && tsc --noEmit`
- `static:knip`: `knip`
- `static:knip-production`: `knip --production`
- `static:dupes`: `jscpd`

Install the dependencies with the versions from `$AOF/package.json` and `$AOF/apps/laura/package.json`:
- dependencies: `next`, `react`, `react-dom`, `next-intl`, `next-themes`, `zod`, `@t3-oss/env-nextjs`, `class-variance-authority`;
- dev dependencies: `@biomejs/biome`, `ultracite`, `oxlint`, `oxlint-tsgolint`, `knip`, `jscpd`, `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`, `typescript`, `tsx`, `@types/node`, `@types/react`, `@types/react-dom`, `babel-plugin-react-compiler`.

Run `pnpm install`.

- [x] **Step 2: Write `tsconfig.json`**

Merge `$AOF/packages/config/typescript/base.json` and `nextjs.json` into one file and keep every compiler option.
- Add `paths: { "@/*": ["./src/*"] }` and `types: ["node", "vitest/globals"]`.
- `include`: `src`, `scripts`, `e2e`, `*.config.ts`, `*.config.mts`, `next-env.d.ts`, `.next/types/**/*.ts`.

- [x] **Step 3: Port the four lint configs**

- `biome.jsonc`:
  - keep the presets, `vcs.defaultBranch: "dev"` and every rule;
  - drop the override that forbids `@allonfire/shadcn` and app imports, and the `packages/shadcn/src` exclude;
  - add `"!src/shared/components/ui"` (shadcn output, never edited) to `files.includes`.
- `.oxlintrc.json`: unchanged, except the ignore `packages/shadcn/src/**` becomes `src/shared/components/ui/**`.
- `knip.jsonc`:
  - one root workspace with `entry` `["scripts/**/*.ts"]`;
  - `project` uses allonfire's production markers: `["src/**/*.{ts,tsx,css}!", "scripts/**/*.ts!", "!**/tests/**!", "!**/*.test*.{ts,tsx}!", "!*.config.ts!", "!e2e/**!"]`;
  - keep `includeEntryExports: true`;
  - drop every monorepo workspace entry.
- `.jscpd.json`: unchanged, except the ignore `packages/shadcn` becomes `src/shared/components/ui`.

- [x] **Step 4: Write `.env.example`**

Three keys, with comments:

```
# Absolute URL the site is served from (sitemap, canonical links).
SITE_URL=http://localhost:4100
# indexed on production only; unindexed adds X-Robots-Tag: noindex.
SITE_INDEXING=unindexed
# Public base URL of the R2 media bucket, no trailing slash.
NEXT_PUBLIC_MEDIA_URL=https://pub-REPLACE.r2.dev
```

Copy it to `.env.local` for local work.

- [x] **Step 5: Verify**

Run: `pnpm static:lint && pnpm static:dupes`
Expected: both exit 0. There is no source yet; `static:types` runs once Task 5 adds `src/`.

### Task 4: Git hooks move into husky

**Files:**
- Create: `.husky/pre-commit`, `.husky/commit-msg`, `.husky/post-commit`, `.husky/pre-push`
- Delete: `.githooks/` (committed `pre-push` plus the gitignored `post-*`)
- Modify: `.gitignore` (drop the `.githooks/post-*` lines)

- [x] **Step 1: Create the hooks**

- `.husky/commit-msg`: `pnpm exec commitlint --edit "$1"`.
- `.husky/pre-commit`: `pnpm exec lint-staged --allow-empty`, then `pnpm check`. `check` exists from Task 14; until then the line fails with "Missing script". That is expected, and Task 14 Step 3 verifies it.
- `.husky/post-commit`: copy `$AOF/.husky/post-commit` verbatim (the graphify `--update` in the background).
- `.husky/pre-push`: the full contents of `.githooks/pre-push`. Keep the `# >>> iso-init-repo branch guard >>>` … `# <<< iso-init-repo branch guard <<<` markers byte for byte.

Then run:

```bash
chmod +x .husky/pre-commit .husky/commit-msg .husky/post-commit .husky/pre-push
git rm --quiet .githooks/pre-push && rm -rf .githooks
pnpm prepare
```

- [x] **Step 2: Verify the hooks are live**

Run: `git config core.hooksPath && echo 'bad message' | pnpm exec commitlint`
Expected: `.husky/_`, then commitlint fails with `subject-empty` / `type-empty`.

Run: `printf 'refs/heads/x 0 refs/heads/dev 0\n' | .husky/pre-push origin url; echo $?`
Expected: `pre-push: refusing direct push to dev.` and exit status `1`.

---

## Phase 2: App shell

### Task 5: Next config, environment, languages and the empty home

**Files:**
- Create:
  - `next.config.ts`
  - `src/environment/environment.ts`
  - `src/features/i18n/routing.ts`, `src/features/i18n/request.ts`, `src/features/i18n/navigation.ts`
  - `src/features/i18n/translations/it.json`, `src/features/i18n/translations/en.json`
  - `src/proxy.ts`, `src/proxy.test.ts`
  - `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/not-found.tsx`, `src/app/[locale]/[...rest]/page.tsx`
  - `src/shared/constants/units.ts`, `src/shared/constants/http.ts`, `src/shared/constants/site.ts`
  - `vitest.config.ts`, `vitest.setup.ts`
- Port:
  - `$AOF/packages/core/src/features/next/config/utils/aof-create-next-config.ts` (inlined)
  - `$AOF/packages/core/src/features/next/config/utils/aof-with-localized-not-found.ts` → `src/features/i18n/utils/with-localized-not-found.ts`
  - `$AOF/packages/core/src/features/next/i18n/utils/aof-get-request-config.ts` (inlined into `request.ts`)
  - `$AOF/packages/config/tests/vitest/{vitest.config.ts,vitest.setup.ts,app-vitest.ts}` (flattened into the two root files)
- Test: `src/proxy.test.ts`

**Interfaces:**
- Produces:
  - `env` from `@/environment/environment` with `SITE_URL: string`, `SITE_INDEXING: "indexed" | "unindexed"`, `NEXT_PUBLIC_MEDIA_URL: string`;
  - `routing` (next-intl `defineRouting` result) from `@/features/i18n/routing`;
  - `Link`, `getPathname` from `@/features/i18n/navigation`;
  - `withLocalizedNotFound(config: NextConfig, options: { routing: typeof routing; keep?: readonly string[] }): NextConfig`;
  - `UNIT` with `DAYS_PER_YEAR: 365`, `MS_PER_MINUTE: 60_000`, `MS_PER_SECOND: 1000` and `SECONDS_PER_DAY: 86_400` (only what the configs and Task 10 read; keys A to Z);
  - `HTTP` in `src/shared/constants/http.ts`: `HEADER` (`REFERRER_POLICY`, `STRICT_TRANSPORT_SECURITY`, `X_CONTENT_TYPE_OPTIONS`, `X_DNS_PREFETCH_CONTROL`, `X_FRAME_OPTIONS`, `X_ROBOTS_TAG`, all as lower-case header names), `VALUE` (`DENY`, `NOINDEX`, `NOSNIFF`), and `STATUS` (`NOT_FOUND: 404`, `OK: 200`). `next.config.ts` and the e2e tests both read it;
  - `SITE` in `src/shared/constants/site.ts`, with every value listed in Task 9's Interfaces. The home `<h1>` reads `SITE.NAME`.
- Translation namespaces: `Home` (`tagline`), `NotFound` (`title`, `description`), `Footer` (`contact`, `email`, `whatsapp`, `instagram`, `facebook`).

- [x] **Step 1: Port the vitest preset**

`vitest.config.ts` is allonfire's shared preset, with the app helper inlined:
- `globals`, `passWithNoTests`, `restoreMocks`, `unstubEnvs`, `unstubGlobals`, `silent: "passed-only"`;
- the excludes `e2e/**`, `**/*.browser.test.{ts,tsx}`, `**/._*`;
- the tags `unit` and `integration` (the latter with a 30 s timeout written through `UNIT`);
- `resolve.alias { "@": <abs>/src }`, `oxc.jsx.runtime: "automatic"`, `server.deps.inline: ["next-intl"]`.

`vitest.setup.ts` is `$AOF/packages/config/tests/vitest/vitest.setup.ts` verbatim.

Add the dev dependencies `vitest`, `@vitest/coverage-v8` and `@vitest/ui`. Add the scripts:
- `test`: `vitest run`
- `test:unit`: `vitest run --tags-filter=unit`
- `test:integration`: `vitest run --tags-filter=integration`

- [x] **Step 2: Write the failing proxy test `src/proxy.test.ts`**

```ts
// @module-tag unit
// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config } from "./proxy";

const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("the language proxy matcher", () => {
  it("routes pages, with and without a language", () => {
    expect(matches("/")).toBe(true);
    expect(matches("/en")).toBe(true);
    expect(matches("/en/anything")).toBe(true);
  });
  it("leaves files, Next internals and metadata routes to Next", () => {
    expect(matches("/favicon.ico")).toBe(false);
    expect(matches("/_next/static/x.js")).toBe(false);
    expect(matches("/icon.svg")).toBe(false);
    expect(matches("/apple-icon.png")).toBe(false);
    expect(matches("/en/opengraph-image.png")).toBe(false);
    expect(matches("/robots.txt")).toBe(false);
    expect(matches("/sitemap.xml")).toBe(false);
  });
});
```

Run: `pnpm vitest run src/proxy.test.ts`
Expected: FAIL, "Cannot find module './proxy'".

- [x] **Step 3: Implement routing, request, navigation and proxy**

- `routing.ts`: `defineRouting({ locales: ["it", "en"], defaultLocale: "it", localePrefix: "as-needed" })`.
- `request.ts`: `getRequestConfig`. It reads `locale` from `next/root-params`, calls `notFound()` unless `hasLocale(routing.locales, locale)`, and loads translations from a `TRANSLATIONS` record. The record is `as const satisfies Record<Locale, () => Promise<typeof IT>>`, with Italian imported statically and English through `import()`, as in `$AOF/apps/laura/src/features/i18n/request.ts`. Set `timeZone: "Europe/Rome"`.
- `navigation.ts`: `createNavigation(routing)`, exporting `Link` and `getPathname`.
- `proxy.ts`: `export default createMiddleware(routing)`. The `config.matcher` is a string literal (Next reads it statically):

```
"/((?!api|_next|(?:[a-z]{2}/)?(?:apple-icon|icon|opengraph-image)(?:-\\w+)?(?:/\\w+)?$|.*\\..*).*)"
```

Run: `pnpm vitest run src/proxy.test.ts`
Expected: PASS.

- [x] **Step 4: Write `src/environment/environment.ts`**

Use `createEnv` from `@t3-oss/env-nextjs`:
- `server`: `SITE_URL: z.url()` and `SITE_INDEXING: z.enum(["indexed", "unindexed"])`;
- `client`: `NEXT_PUBLIC_MEDIA_URL: z.url()`;
- `emptyStringAsUndefined: true`;
- `experimental__runtimeEnv: { NEXT_PUBLIC_MEDIA_URL: process.env.NEXT_PUBLIC_MEDIA_URL }`.

- [x] **Step 5: Write `next.config.ts`**

Wrap with `createNextIntlPlugin("./src/features/i18n/request.ts")`, then `withLocalizedNotFound(config, { routing })`. The config:
- `poweredByHeader: false`, `reactCompiler: true`, `typedRoutes: true`, `logging: { browserToTerminal: true }`;
- `headers()` returns, on `/(.*)`, the five security headers from `aof-create-next-config.ts`, with names and fixed values from `HTTP`. It adds `X-Robots-Tag: noindex` when `process.env.SITE_INDEXING !== "indexed"`.

Leave out `output: "standalone"`, the PWA, `transpilePackages`, `allowedDevOrigins` and `cacheComponents`.

Port `withLocalizedNotFound`. `CORE_ROUTES` and `NEXT.INTERNALS` become the kept list `["_next", "icon", "apple-icon"]` (the share image lives under `[locale]`, Task 9). Keep the `(?-i:` case-sensitive lookahead and its comment.

- [x] **Step 6: Write the pages**

- `[locale]/layout.tsx`:
  - `generateStaticParams = () => routing.locales.map((locale) => ({ locale }))`;
  - `<html lang={locale} suppressHydrationWarning>`;
  - `NextIntlClientProvider` around `children`;
  - it imports `../globals.css`; create an empty `src/app/globals.css` now, and Task 7 fills it.
- `[locale]/page.tsx`: a `<main>` with an `<h1>` holding `SITE.NAME` (a name, not translated; Task 9 puts the logo inside it with the same accessible name) and one translated `<p>` from `t("Home.tagline")`. That is the spec's "one translated line".
- `not-found.tsx`: the `NotFound.title` and `NotFound.description` translations.
- `[...rest]/page.tsx`: calls `notFound()`.

Translations:
- `it.json`: `Home.tagline` "Amplificatori valvolari e cabinet costruiti a mano.", `NotFound.title` "Pagina non trovata", `NotFound.description` "Questa pagina non esiste.". The `Footer` keys are added in Task 7.
- `en.json`: the same keys, in English.

Add the dev dependency `@lingual/i18n-check` and the script `static:i18n`: `i18n-check --locales src/features/i18n/translations --source it`.

- [x] **Step 7: Verify**

Run: `pnpm static:types && pnpm static:i18n && pnpm vitest run && SITE_URL=http://localhost:4100 SITE_INDEXING=unindexed NEXT_PUBLIC_MEDIA_URL=https://example.com pnpm next build`
Expected: everything exits 0. The build output lists `/[locale]` as SSG (●) with `/it` and `/en` pre-rendered.

### Task 6: Cloudflare Worker build and routing e2e

**Files:**
- Create: `open-next.config.ts`, `wrangler.jsonc`, `.dev.vars.example`, `playwright.config.ts`, `e2e/routing.spec.ts`, `scripts/ci/worker-size.ts`, `scripts/ci/tests/worker-size.test.ts`
- Modify: `next.config.ts` (append `initOpenNextCloudflareForDev()`), `package.json`
- Port: `$AOF/packages/config/tests/e2e/playwright.config.ts` (only the generic parts)

**Interfaces:**
- Produces these scripts:
  - `build`: `find .next -name '._*' -delete 2>/dev/null; next build`
  - `build:worker`: `opennextjs-cloudflare build && wrangler deploy --dry-run --outdir .open-next/dry | tee .open-next/dry.log && tsx scripts/ci/worker-size.ts .open-next/dry.log`
  - `preview`: `opennextjs-cloudflare build && opennextjs-cloudflare preview`
  - `deploy:staging`: `opennextjs-cloudflare deploy --env=staging` (deploys the output of `build:worker`)
  - `deploy:production`: `opennextjs-cloudflare deploy`
  - `cf-typegen`: `wrangler types --env-interface CloudflareEnv cloudflare-env.d.ts`
  - `test:e2e`: `playwright test`
- Produces `workerGzipKib(log: string): number`, plus `WORKER` with `LIMIT.GZIP_KIB: 3072`, in `scripts/ci/worker-size.ts`. The script exits 1 with `::error title=Worker too large::` when the size is at or over the limit.

- [x] **Step 1: Write `open-next.config.ts`**

```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is pre-rendered; the cache is read-only (docs/adr/0004).
export default defineCloudflareConfig({
  enableCacheInterception: true,
  incrementalCache: staticAssetsIncrementalCache,
});
```

Add the dev dependencies `@opennextjs/cloudflare` (`>=1.20.3`) and `wrangler`.

- [x] **Step 2: Write `wrangler.jsonc`**

The OpenNext template:
- `main: ".open-next/worker.js"`;
- `compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"]`;
- `assets { directory: ".open-next/assets", binding: "ASSETS" }`;
- `name: "sae-audio-devices"`, with `services: [{ binding: "WORKER_SELF_REFERENCE", service: "sae-audio-devices" }]`;
- `env.staging` with `name: "sae-audio-devices-staging"` and its own `WORKER_SELF_REFERENCE` pointing at `sae-audio-devices-staging`.

There is no `images` binding and no `r2_buckets` (the bucket is reached only by the upload scripts). Use today's date for `compatibility_date`.

`.dev.vars.example` holds `NEXTJS_ENV=development`.

- [x] **Step 3: Write `playwright.config.ts`**

Keep from allonfire:
- `testDir: "./e2e"`, `fullyParallel`, `forbidOnly: !!process.env.CI`, `retries: 2` in CI;
- `trace: "on-first-retry"`, reporters `github`+`html` in CI and `list` locally;
- projects `chromium`, `webkit`, `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 15).

`webServer`: `{ command: "pnpm preview", url: "http://localhost:8787", reuseExistingServer: !process.env.CI, timeout: 5 * UNIT.MS_PER_MINUTE }`.

Add the dev dependencies `@playwright/test` and `playwright`.

- [x] **Step 4: Write the failing `e2e/routing.spec.ts`**

Read the copy from the translation JSON imports (`IT`, `EN`), never retype it.

```ts
test("/ serves Italian without a prefix", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.getByRole("heading", { level: 1, name: SITE.NAME })).toBeVisible();
});
test("/en serves English", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
test("/it redirects to the unprefixed URL", async ({ page }) => {
  await page.goto("/it");
  await expect(page).toHaveURL("/");
});
for (const path of ["/xx/foo", "/EN", "/foo.png"]) {
  test(`${path} answers the localized 404`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(HTTP.STATUS.NOT_FOUND);
    await expect(page.getByRole("heading", { name: IT.NotFound.title })).toBeVisible();
  });
}
test("every page carries the security headers and noindex off production", async ({ request }) => {
  const response = await request.get("/");
  expect(response.headers()[HTTP.HEADER.X_FRAME_OPTIONS]).toBe(HTTP.VALUE.DENY);
  expect(response.headers()[HTTP.HEADER.X_ROBOTS_TAG]).toBe(HTTP.VALUE.NOINDEX);
});
```

Run: `pnpm exec playwright install chromium webkit && pnpm test:e2e --project=chromium`
Expected: FAIL until the Worker builds. The first run shows whether `pnpm preview` serves.

- [x] **Step 5: Make the Worker build and serve**

Append `initOpenNextCloudflareForDev()` to `next.config.ts`, as the OpenNext guide shows. Create `.dev.vars` from the example. Make `.env.local` the source of the build-time values (Task 3).

Run: `pnpm test:e2e`
Expected: PASS on all four projects.

Then check the Worker size. Write `scripts/ci/tests/worker-size.test.ts` (`// @module-tag unit`):

```ts
expect(workerGzipKib("Total Upload: 13833.20 KiB / gzip: 2295.89 KiB")).toBe(2295.89);
expect(() => workerGzipKib("no size here")).toThrow();
```

Implement `workerGzipKib`, then run: `pnpm vitest run scripts/ci && pnpm build:worker`
Expected: PASS, and `build:worker` exits 0 with the gzip size under `WORKER.LIMIT.GZIP_KIB`.

- [x] **Step 6: If the proxy fails on Workers**

Apply ADR 0002's fallback and record the switch in that ADR, then rerun Step 5:
1. delete `src/proxy.ts` and its test;
2. set `localePrefix: "always"`;
3. add `redirects: [{ source: "/", destination: "/it", permanent: true }]`;
4. update the `e2e/routing.spec.ts` URLs to `/it`.

Skip this step when Step 5 passes.

### Task 7: Theme, fonts and design tokens

**Files:**
- Create: `src/app/globals.css` (fill it), `src/shared/styles/theme.css`, `src/shared/styles/base.css`, `components.json`, `src/shared/utils/cn.ts`, `src/shared/components/theme-provider.tsx`, `e2e/theme.spec.ts`
- Modify: `src/app/[locale]/layout.tsx`
- Port: `$AOF/packages/shadcn/src/styles/globals.css`, `$AOF/packages/ui/src/styles/base.css`, `$AOF/packages/design/src/designs/ocean/theme.css` (structure only), `$AOF/packages/core/src/features/next/providers/components/aof-theme-provider.tsx`, `$AOF/apps/laura/components.json`, `$AOF/apps/laura/postcss.config.mjs`

**Interfaces:**
- Produces:
  - `cn(...inputs: ClassValue[]): string`;
  - `ThemeProvider(props: ThemeProviderProps)`, ported from `aof-theme-provider.tsx` as is (it spreads its props and keeps the inert-script fix for React 19);
  - the CSS tokens `--background`, `--foreground`, `--card`, `--muted`, `--muted-foreground`, `--primary`, `--primary-foreground`, `--border`, `--ring`, plus the rest of shadcn's `base-nova` set, and `--font-sans`, `--font-heading`.

- [x] **Step 1: Write the failing `e2e/theme.spec.ts`**

```ts
// The body wears --background, resolved through a probe element so hex and rgb compare.
const bodyWearsBackgroundToken = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.background = "var(--background)";
    document.body.append(probe);
    const token = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { body: getComputedStyle(document.body).backgroundColor, token };
  });
for (const colorScheme of ["dark", "light"] as const) {
  test(`${colorScheme} system scheme paints the body with its --background token`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(colorScheme === "dark" ? /dark/ : /^(?!.*dark)/);
    const { body, token } = await bodyWearsBackgroundToken(page);
    expect(body).toBe(token);
  });
}
test("the two schemes resolve different backgrounds", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const dark = (await bodyWearsBackgroundToken(page)).token;
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  expect((await bodyWearsBackgroundToken(page)).token).not.toBe(dark);
});
test("headings use Russo One and text Poppins", async ({ page }) => {
  await page.goto("/");
  expect(await page.getByRole("heading", { level: 1 }).evaluate((h) => getComputedStyle(h).fontFamily)).toContain("Russo One");
  expect(await page.locator("p").first().evaluate((p) => getComputedStyle(p).fontFamily)).toContain("Poppins");
});
```

Run: `pnpm test:e2e --project=chromium e2e/theme.spec.ts`
Expected: FAIL.

- [x] **Step 2: Implement**

- Run `pnpm dlx shadcn@4.21.0 init` (the version allonfire's `design-system.md` pins), with `components.json` shaped like Laura's:
  - `style "base-nova"`, `rsc true`, `baseColor "neutral"`, `cssVariables true`;
  - `css` set to `src/app/globals.css`;
  - aliases `@/shared/components`, `@/shared/components/ui`, `@/shared/utils`.
- Move `cn` to `src/shared/utils/cn.ts`.
- Dependencies: `tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css`, `clsx`, `tailwind-merge`, `@fontsource/russo-one`, `@fontsource/poppins`.
- `globals.css` imports in this order: `tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`, `@fontsource/russo-one/400.css`, `@fontsource/poppins/{400,500,600}.css`, `../shared/styles/theme.css`, `../shared/styles/base.css`.
  - Then `@custom-variant dark (&:is(.dark *));`, `@source "../";` and the shadcn `@theme inline` mapping.
  - Fontsource ships the woff2 files that the bundler self-hosts. This replaces allonfire's hand-written `@font-face`, and `next/font` is still not used.
- `theme.css`:
  - `:root` holds the light tokens with `color-scheme: light`;
  - `.dark` holds `color-scheme: dark` and the Global Constraints palette (`--background: #0d0d0d`, `--card: #282828`, `--foreground: #ffffff`, `--muted-foreground: #8c8c8c`, `--primary: #e64f47`);
  - `@theme inline { --font-sans: "Poppins", sans-serif; --font-heading: "Russo One", sans-serif; }`.
  - Pick light values that pass AA. Check `--foreground` on `--background` and `--primary-foreground` on `--primary`, and write each ratio in a comment.
- `base.css`: allonfire's `@layer base` minus the Sonner and scrollbar rules. Add `h1, h2, h3 { font-family: var(--font-heading) }`.
- `theme-provider.tsx`: port allonfire's unchanged. The layout passes `attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange` and wraps the body in it.

Run: `pnpm test:e2e --project=chromium e2e/theme.spec.ts`
Expected: PASS.

### Task 8: Tailwind canonical classes

**Files:**
- Create: `scripts/tailwind/canonicalize.ts`, `scripts/tailwind/canonicalize-source.ts`, `scripts/tailwind/tests/canonicalize-source.test.ts`
- Port: `$AOF/packages/core/src/features/tailwind/{canonicalize,canonicalize-source}.ts` and their existing tests

**Interfaces:**
- Produces: the scripts `tailwind:canonicalize` (`tsx scripts/tailwind/canonicalize.ts --css src/app/globals.css --dir src`), `static:tailwind` (`pnpm tailwind:canonicalize --check`) and `tailwind:fix` (`pnpm tailwind:canonicalize && biome check --write src`).

- [x] **Step 1: Port the tests and run them**

Copy allonfire's canonicalize tests into `scripts/tailwind/tests/` with fixed imports.

Run: `pnpm vitest run scripts/tailwind`
Expected: FAIL, missing module.

- [x] **Step 2: Port the two files unchanged apart from imports**

Add the dev dependency `@tailwindcss/node`.

Run: `pnpm vitest run scripts/tailwind && pnpm static:tailwind`
Expected: PASS, and `static:tailwind` exits 0.

### Task 9: Logo, icons, contact footer and metadata

**Files:**
- Create:
  - `src/shared/components/sae-logo.tsx`
  - `src/shared/constants/site.ts`
  - `src/shared/components/site-footer.tsx`
  - `src/app/icon.svg`, `src/app/apple-icon.png`, `public/favicon.ico`
  - `src/app/[locale]/opengraph-image.png`, `src/app/[locale]/opengraph-image.alt.txt` (under `[locale]`: the layout's `openGraph` replaces a root-level image's tags)
  - `src/app/robots.ts`, `src/app/sitemap.ts`
  - `src/features/metadata/utils/indexed.ts`, `src/features/metadata/utils/tests/indexed.test.ts`
  - `e2e/home.spec.ts`
- Modify: `src/app/[locale]/layout.tsx` (metadata, footer), `src/app/[locale]/page.tsx` (logo), `it.json`, `en.json` (`Footer`)
- Port: `$AOF/packages/core/src/features/next/metadata/utils/aof-indexed.ts`
- Port (added while implementing, to stay with allonfire): `aof-base-metadata.ts` and `aof-base-viewport.ts` as `src/features/metadata/utils/base-metadata.ts`, without the PWA half; `METADATA` (`src/features/metadata/constants/metadata.ts`) with `INDEXING`, `OG_LOCALE`, `PATH`, `THEME_COLOR`; next-intl's `AppConfig` augmentation in `src/features/i18n/app-config.ts`.
- One-off, not committed: `public/assets-recap.png`, a picture of every site asset as allonfire's apps keep one (gitignored).

**Interfaces:**
- Produces:
  - `SITE` with:
    - `CONTACT.EMAIL: "info@sae-audio.it"`;
    - `CONTACT.WHATSAPP_NUMBER: "393289231104"`;
    - `SOCIAL.FACEBOOK: "https://www.facebook.com/SAEamplification"`;
    - `SOCIAL.INSTAGRAM: "https://www.instagram.com/sae_audiodevices"`;
    - `NAME: "SAE Audio Devices"`.
  - `SaeLogo(props: SVGProps<SVGSVGElement>)`.
  - `SiteFooter()` (a server component).
  - `robotsFor(indexing: SiteIndexing, siteUrl: string): MetadataRoute.Robots`.
  - `alternatesFor(path: string, locale: Locale, siteUrl: string): Metadata["alternates"]` (canonical in the page's own language; an Italian canonical on `/en` would drop the English page from search).
  - `sitemapEntries(paths: readonly string[], siteUrl: string): MetadataRoute.Sitemap`.

- [x] **Step 1: Write the failing unit test `indexed.test.ts`**

```ts
// @module-tag unit
describe("indexing helpers", () => {
  it("lists the sitemap only when indexed", () => {
    expect(robotsFor("indexed", "https://x.dev").sitemap).toBe("https://x.dev/sitemap.xml");
    expect(robotsFor("unindexed", "https://x.dev").sitemap).toBeUndefined();
  });
  it("gives Italian the unprefixed URL, English /en, and x-default Italian", () => {
    expect(alternatesFor("/", "https://x.dev")).toEqual({
      canonical: "https://x.dev/",
      languages: { it: "https://x.dev/", en: "https://x.dev/en", "x-default": "https://x.dev/" },
    });
  });
  it("writes one sitemap entry per path with both languages", () => {
    expect(sitemapEntries(["/"], "https://x.dev")).toHaveLength(1);
  });
});
```

Run: `pnpm vitest run src/features/metadata`
Expected: FAIL.

- [x] **Step 2: Port `indexed.ts`**

Port `aof-indexed.ts`, building the paths with `getPathname` from `@/features/i18n/navigation`.
- `robots.ts`: `robotsFor(env.SITE_INDEXING, env.SITE_URL)`.
- `sitemap.ts`: `sitemapEntries(["/"], env.SITE_URL)`.
- The layout's `generateMetadata` sets `metadataBase` from `env.SITE_URL`, `title: SITE.NAME`, `alternates: alternatesFor("/", env.SITE_URL)` and `openGraph.siteName`.

Run: `pnpm vitest run src/features/metadata`
Expected: PASS.

- [x] **Step 3: Convert the logo and icons (one-off; outputs are committed)**

```bash
pdftocairo -svg -f 1 -l 1 "assets-sergio/logo_SAE_Audio Devices.pdf" .media/logo.svg
```

Clean `.media/logo.svg` into a JSX component, `SaeLogo`:
- keep the `viewBox`;
- set every path's `fill` to `currentColor` (the source fill is `#231F20`);
- drop the empty `fill="none"` groups;
- give it `role="img"` and `aria-label={SITE.NAME}`.

Build `src/app/icon.svg` from the "SAE" letter paths only, without "AUDIO DEVICES": white (`#FFFFFF`) on a `#0D0D0D` square `viewBox` with about 10 % padding. Then generate the raster icons:

```bash
rsvg-convert -w 180 -h 180 src/app/icon.svg -o src/app/apple-icon.png
for s in 16 32 48; do rsvg-convert -w $s -h $s src/app/icon.svg -o .media/fav-$s.png; done
magick .media/fav-16.png .media/fav-32.png .media/fav-48.png public/favicon.ico
rsvg-convert -w 1200 -h 630 -b '#0D0D0D' .media/logo-white.svg -o 'src/app/[locale]/opengraph-image.png'
```

`.media/logo-white.svg` is the cleaned logo with `fill="#FFFFFF"`, centred in a 1200×630 `viewBox`. `opengraph-image.alt.txt` holds `SAE Audio Devices`.

- [x] **Step 4: Write the failing `e2e/home.spec.ts`**

```ts
test("home shows the logo and the contact links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: SITE.NAME })).toBeVisible();
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: IT.Footer.email })).toHaveAttribute("href", `mailto:${SITE.CONTACT.EMAIL}`);
  await expect(footer.getByRole("link", { name: IT.Footer.whatsapp })).toHaveAttribute("href", `https://wa.me/${SITE.CONTACT.WHATSAPP_NUMBER}`);
  await expect(footer.getByRole("link", { name: IT.Footer.instagram })).toHaveAttribute("href", SITE.SOCIAL.INSTAGRAM);
  await expect(footer.getByRole("link", { name: IT.Footer.facebook })).toHaveAttribute("href", SITE.SOCIAL.FACEBOOK);
});
test("icons, robots and sitemap are served", async ({ request }) => {
  for (const path of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/robots.txt", "/sitemap.xml"]) {
    expect((await request.get(path)).status()).toBe(200);
  }
});
```

Run: `pnpm test:e2e --project=chromium e2e/home.spec.ts`
Expected: FAIL.

- [x] **Step 5: Implement the footer and the home page logo**

`SiteFooter` renders `<footer>` with the four links:
- the label of each comes from `Footer.*`;
- the external ones (Instagram, Facebook, WhatsApp) have `target="_blank" rel="noopener noreferrer"`.

In `site.ts`, `EMAIL` notes that Cloudflare Email Routing forwards it (docs/guides/deployment.md, Before going live).

The home page renders `<SaeLogo className="w-full max-w-md" />` above the heading.

Run: `pnpm test:e2e`
Expected: PASS on all projects.

---

## Phase 3: Media pipeline

### Task 10: Media constants, manifest and pure helpers

**Files:**
- Create:
  - `src/features/media/constants/media.ts`
  - `src/features/media/utils/media-manifest-schema.ts`
  - `src/features/media/constants/media-manifest.json` (initial value `{ "groups": {} }`)
  - `scripts/media/utils/sources.ts`
  - `scripts/media/utils/manifest.ts`
  - `scripts/media/tests/sources.test.ts`, `scripts/media/tests/manifest.test.ts`

**Interfaces:**
- Produces:
  - `MEDIA`, keys A to Z:
    - `BUCKET: "sae-audio-media"`;
    - `CACHE.CONTROL`, built from `UNIT` as `public, max-age=${UNIT.DAYS_PER_YEAR * UNIT.SECONDS_PER_DAY}, immutable`;
    - `CONTENT_TYPE: { aac: "audio/aac", m4a: "audio/mp4", avif: "image/avif" }`, so `MEDIA.CONTENT_TYPE[source.ext]` type-checks for any audio source;
    - `DEFAULT.INPUT_DIR: "assets-sergio"`, `DEFAULT.OUTPUT_DIR: ".media"`;
    - `EXTENSION: { audio: ["aac", "m4a"], image: ["jpeg", "jpg", "png"] }`, written `as const satisfies Record<MediaKind, readonly string[]>`;
    - `GROUP.MISC: "misc"`;
    - `KIND: { AUDIO: "audio", IMAGE: "image" }`;
    - `LIMIT.HASH_CHARS: 8`;
    - `MANIFEST_PATH: "src/features/media/constants/media-manifest.json"`;
    - `SIZE.THUMBNAIL_PX: 960`, `SIZE.WIDTHS_PX: [480, 960, 1440, 1920]`;
    - `AVIF.QUALITY: 64` (the value allonfire stores its pictures at, `IMAGE.FORMAT.QUALITY`).
  - The types come from zod, in `src/features/media/utils/media-kind-schema.ts`:
    - `MediaKind = z.infer<typeof mediaKindSchema>`, where `mediaKindSchema = z.enum(MEDIA.KIND)`;
    - `AudioExtension = z.infer<typeof audioExtensionSchema>`, where `audioExtensionSchema = z.enum(MEDIA.EXTENSION.audio)`;
    - `ImageExtension`, built the same way over `MEDIA.EXTENSION.image`.
  - The schema `mediaManifestSchema`, file-local, exporting the inferred types:
    - `MediaManifest = { groups: Record<string, MediaGroup> }`;
    - `MediaGroup = { images: Record<string, MediaImageEntry>; audio: Record<string, MediaAudioEntry> }`;
    - `MediaImageEntry = { height: number; maxWidth: number; uploaded: boolean; width: number; widths: number[] }`;
    - `MediaAudioEntry = { ext: AudioExtension; uploaded: boolean }`.
    - Export `parseMediaManifest(value: unknown): MediaManifest`, because the scripts parse with it.
  - `slugify(name: string): string`.
  - `contentHash(bytes: Uint8Array): string` (8 lower-case hex characters).
  - `planWidths(originalWidth: number): number[]`.
  - `type MediaSource = { group: string; path: string; stem: string } & ({ kind: "image"; ext: ImageExtension } | { kind: "audio"; ext: AudioExtension })`.
  - `listSources(root: string, kind: MediaKind): Promise<MediaSource[]>`.
  - `mergeManifest(previous: MediaManifest, next: MediaManifest): MediaManifest`.
  - `readManifest(): Promise<MediaManifest>` and `writeManifest(manifest: MediaManifest): Promise<void>`. Both use `MEDIA.MANIFEST_PATH`; writing uses `JSON.stringify(manifest, null, 2)` plus a trailing newline, with keys sorted.

- [x] **Step 1: Write the failing tests**

`sources.test.ts` (`// @module-tag unit`):

```ts
it("slugs folder and file names", () => {
  expect(slugify("BLUE DELUXE")).toBe("blue-deluxe");
  expect(slugify("2x12")).toBe("2x12");
  expect(slugify("CAB 2x12 G12-65 open back (3)")).toBe("cab-2x12-g12-65-open-back-3");
  expect(slugify("IMG_1324")).toBe("img-1324");
});
it("hashes bytes to 8 hex characters, stable per content", () => {
  expect(contentHash(new Uint8Array([1, 2, 3]))).toMatch(/^[0-9a-f]{8}$/);
  expect(contentHash(new Uint8Array([1, 2, 3]))).toBe(contentHash(new Uint8Array([1, 2, 3])));
});
it("plans fixed widths without upscaling, adding the original when narrower", () => {
  expect(planWidths(4032)).toEqual([480, 960, 1440, 1920]);
  expect(planWidths(1920)).toEqual([480, 960, 1440, 1920]);
  expect(planWidths(1200)).toEqual([480, 960, 1200]);
  expect(planWidths(696)).toEqual([480, 696]);
  expect(planWidths(400)).toEqual([400]);
});
it("lists images per Model folder and loose root images as misc, skipping sidecars and non-images", async () => {
  // build a tmp dir: "BLUE DELUXE/IMG_1.JPG", "BLUE DELUXE/._IMG_1.JPG", "loose.jpg", "brief.md", "logo.pdf"
  const sources = await listSources(tmp, "image");
  expect(sources.map(({ group, stem }) => `${group}/${stem}`).sort()).toEqual(["blue-deluxe/img-1", "misc/loose"]);
});
```

`manifest.test.ts` (`// @module-tag unit`):

```ts
it("keeps uploaded for unchanged keys and drops keys whose source is gone", () => {
  const previous = { groups: { a: { images: { "x-11111111": { ...img, uploaded: true }, "gone-22222222": { ...img, uploaded: true } }, audio: {} } } };
  const next = { groups: { a: { images: { "x-11111111": { ...img, uploaded: false } }, audio: {} } } };
  expect(mergeManifest(previous, next).groups.a.images).toEqual({ "x-11111111": { ...img, uploaded: true } });
});
it("rejects a manifest with a width outside the plan", () => {
  expect(() => parseMediaManifest({ groups: { a: { images: { k: { ...img, widths: ["x"] } }, audio: {} } } })).toThrow();
});
```

Run: `pnpm vitest run scripts/media`
Expected: FAIL.

- [x] **Step 2: Implement the files listed under Interfaces**

- `slugify`: NFKD, strip diacritics, lower-case, every run of characters outside `[a-z0-9]` becomes `-`, trim the dashes.
- `contentHash`: `node:crypto` `createHash("sha256")`, cut to `MEDIA.LIMIT.HASH_CHARS`.
- `listSources`:
  - reads one level of subfolders plus the root files;
  - skips names starting with `._`;
  - matches extensions case-insensitively against `MEDIA.EXTENSION[kind]` and narrows each one with the kind's zod schema;
  - the group is `slugify(folder)`, or `MEDIA.GROUP.MISC` for root files.

Run: `pnpm vitest run scripts/media`
Expected: PASS.

### Task 11: Image and audio scripts

**Files:**
- Create: `scripts/media/images.ts`, `scripts/media/upload.ts`, `scripts/media/audio.ts`, `scripts/media/utils/process-image.ts`, `scripts/media/utils/r2-put.ts`, `scripts/media/tests/process-image.test.ts`, `scripts/media/tests/r2-put.test.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: everything Task 10 produces.
- Produces:
  - `processImage(source: MediaSource, outputDir: string): Promise<{ key: string; entry: MediaImageEntry }>`. `key` is `<stem>-<hash8>`. It writes `<outputDir>/<group>/<key>-<w>.avif` for each `w` in `planWidths(width)`. `entry.maxWidth` is the last planned width.
  - `type R2Put = { objectKey: string; file: string; contentType: string }`.
  - `wranglerPutArgs(put: R2Put): string[]` returns `["r2", "object", "put", \`${MEDIA.BUCKET}/${objectKey}\`, "--file", file, "--content-type", contentType, "--cache-control", MEDIA.CACHE.CONTROL, "--remote"]`.
  - `runPut(put: R2Put): Promise<void>` spawns `pnpm exec wrangler …wranglerPutArgs(put)` and rejects on a non-zero exit.
  - Scripts:
    - `media:images`: `tsx scripts/media/images.ts [inputDir]`;
    - `media:upload`: `tsx scripts/media/upload.ts`;
    - `media:audio`: `tsx scripts/media/audio.ts [inputDir]`.

- [x] **Step 1: Write the failing tests**

`process-image.test.ts` is `// @module-tag unit`: sharp on a temporary folder needs no running service, as with allonfire's image tests. It generates a 1200×800 JPEG with sharp into a tmp folder `Model A/`, then:

```ts
const { key, entry } = await processImage(source, out);
expect(key).toMatch(/^photo-[0-9a-f]{8}$/);
expect(entry).toEqual({ width: 1200, height: 800, widths: [480, 960, 1200], maxWidth: 1200, uploaded: false });
for (const w of [480, 960, 1200]) {
  const meta = await sharp(join(out, "model-a", `${key}-${w}.avif`)).metadata();
  expect(meta.format).toBe("heif"); // sharp reports AVIF as its HEIF container
  expect(meta.compression).toBe("av1");
  expect(meta.width).toBe(w);
}
```

`r2-put.test.ts` (`// @module-tag unit`):

```ts
expect(wranglerPutArgs({ objectKey: "a/x-1-480.avif", file: "f", contentType: MEDIA.CONTENT_TYPE.avif }))
  .toEqual(["r2", "object", "put", `${MEDIA.BUCKET}/a/x-1-480.avif`, "--file", "f", "--content-type", "image/avif", "--cache-control", "public, max-age=31536000, immutable", "--remote"]);
```

Run: `pnpm vitest run scripts/media`
Expected: FAIL.

- [x] **Step 2: Implement**

Add the dev dependency `sharp`.
- `processImage`: `.rotate()` (EXIF orientation), then `.resize({ width: w, withoutEnlargement: true })`, then `.avif({ quality: MEDIA.AVIF.QUALITY })`. It hashes the source bytes with `contentHash`.
- `images.ts`:
  - `listSources(arg ?? MEDIA.DEFAULT.INPUT_DIR, "image")`;
  - runs `processImage` for each source;
  - builds the next manifest, keeping each group's existing `audio`;
  - `writeManifest(mergeManifest(await readManifest(), next))`.
- `upload.ts`: for each image entry with `uploaded: false`, run `runPut` on each width file from `.media/`, then set `uploaded: true` and write the manifest after each image. An interrupted run then resumes without re-uploading.
- `audio.ts`: `listSources(arg, "audio")`. It hashes, puts `<group>/audio/<stem>-<hash8>.<ext>` with `MEDIA.CONTENT_TYPE[ext]`, and records `{ ext, uploaded: true }`. It skips keys that are already uploaded.

Run: `pnpm vitest run scripts/media`
Expected: PASS.

- [x] **Step 3: Dry run on the real originals (no upload)**

Run: `pnpm media:images && git diff --stat src/features/media/constants/media-manifest.json`
Expected: the manifest lists groups `1x12`, `2x12`, `blue-deluxe`, `bluesmaster`, `dumblelator`, `misc`, `overdrive-special`, `rocker` (the ROCKER folder), `steel-string-singer`, `ultraphonix`, and `.media/` holds the AVIF files. Revert the manifest to `{ "groups": {} }` afterwards with `git checkout`. The real upload happens after the Cloudflare setup (Task 20).

### Task 12: Image loader and the media image component

**Files:**
- Create: `src/features/media/utils/media-image-loader.ts`, `src/features/media/utils/media-src.ts`, `src/features/media/utils/tests/media-image-loader.test.ts`, `src/features/media/components/media-image.tsx`, `src/features/media/components/tests/media-image.browser.test.tsx`, `vitest.browser.config.ts`, `vitest.browser.setup.ts`
- Modify: `next.config.ts` (`images`), `knip.jsonc`
- Port: `$AOF/packages/config/tests/browser/vitest.browser.config.ts`

**Interfaces:**
- Consumes: `MEDIA`, `MediaImageEntry`, the manifest JSON, `env.NEXT_PUBLIC_MEDIA_URL`.
- Produces:
  - `mediaSrc(group: string, key: string, maxWidth: number): string` returns `` `${group}/${key}:${maxWidth}` ``;
  - default export `mediaImageLoader({ src, width }: ImageLoaderProps): string`;
  - `MediaImage({ group, imageKey, ...props }: Omit<ImageProps, "height" | "loader" | "priority" | "src" | "width"> & { group: string; imageKey: string })`, the shape of allonfire's `aof-image.tsx`. `priority` is deprecated in Next 16, so callers use `preload`, which arrives through `...props`. It reads the entry from the manifest, throws when the key is missing (a build-time failure), and renders `next/image` with `width`, `height`, `src={mediaSrc(...)}` and the rest of the props spread.
  - The scripts `test:browser` (`vitest run --config vitest.browser.config.ts`) and `e2e` (`pnpm test:browser && pnpm test:e2e`).

- [x] **Step 1: Write the failing loader test (`// @module-tag unit`)**

```ts
const url = (src: string, width: number) => mediaImageLoader({ src, width, quality: 75 });
it("snaps up to the next fixed width", () => {
  expect(url("bluesmaster/img-1-abcdef12:1920", 800)).toBe(`${MEDIA_URL}/bluesmaster/img-1-abcdef12-960.avif`);
  expect(url("bluesmaster/img-1-abcdef12:1920", 3840)).toBe(`${MEDIA_URL}/bluesmaster/img-1-abcdef12-1920.avif`);
});
it("caps at the image's own maximum, which always exists", () => {
  expect(url("misc/fb-img-abcdef12:696", 960)).toBe(`${MEDIA_URL}/misc/fb-img-abcdef12-696.avif`);
  expect(url("misc/fb-img-abcdef12:696", 480)).toBe(`${MEDIA_URL}/misc/fb-img-abcdef12-480.avif`);
});
it("rejects a src without its maximum width", () => {
  expect(() => url("misc/fb-img-abcdef12", 480)).toThrow();
});
```

`MEDIA_URL` is stubbed with `vi.stubEnv("NEXT_PUBLIC_MEDIA_URL", "https://media.test")`.

Run: `pnpm vitest run src/features/media`
Expected: FAIL.

- [x] **Step 2: Implement the loader and the `next.config.ts` images block**

`images: { loader: "custom", loaderFile: "./src/features/media/utils/media-image-loader.ts", deviceSizes: [...MEDIA.SIZE.WIDTHS_PX], imageSizes: [...MEDIA.SIZE.WIDTHS_PX] }`. Next then asks only for widths that exist.

The loader imports only `MEDIA` and `env`, never the manifest.

Run: `pnpm vitest run src/features/media`
Expected: PASS.

- [x] **Step 3: Write the failing browser test `media-image.browser.test.tsx` (`// @module-tag integration`)**

Port the browser preset: chromium and webkit, include `src/**/*.browser.test.{ts,tsx}`. `maxWorkers` is `VITEST.BROWSER.LIMIT.MAX_WORKERS` (3) and the poll timeout is `VITEST.BROWSER.TIMEOUT.POLL_MS` (`10 * UNIT.MS_PER_SECOND`), both from a new `src/shared/constants/vitest.ts`, as in allonfire. Add the dev dependencies `@vitest/browser-playwright` and `vitest-browser-react`. Mock the manifest import with one entry `{ width: 1200, height: 800, widths: [480, 960, 1200], maxWidth: 1200, uploaded: true }`, then:

```ts
const screen = await render(<MediaImage group="a" imageKey="x-abcdef12" alt="Front" sizes="100vw" />);
const img = screen.getByRole("img", { name: "Front" });
await expect.element(img).toHaveAttribute("width", "1200");
expect(img.element().getAttribute("srcset")).toContain("/a/x-abcdef12-1200.avif");
expect(img.element().getAttribute("srcset")).not.toContain("-1440.avif");
```

Run: `pnpm test:browser`
Expected: FAIL.

- [x] **Step 4: Implement `MediaImage` and the knip ignore**

Add `"src/features/media/components/media-image.tsx": ["files"]` to `knip.jsonc` `ignoreIssues`, only the issue types knip reports for it, with the comment `// Used by the first Model page; the scaffolding ships it unused (spec: Media pipeline).` above it.

Run: `pnpm test:browser && pnpm static:knip`
Expected: PASS, and knip exits 0.

### Task 13: YouTube embed

**Files:**
- Create: `src/features/media/components/youtube-video.tsx`, `src/features/media/components/tests/youtube-video.browser.test.tsx`
- Modify: `knip.jsonc`

**Interfaces:**
- Produces: `YouTubeVideo({ videoId, title, thumbnailKey }: { videoId: string; title: string; thumbnailKey: { group: string; imageKey: string } })`. This is a client component. Its thumbnail is the `mediaImageLoader` URL at `MEDIA.SIZE.THUMBNAIL_PX` for that manifest entry.

- [x] **Step 1: Write the failing browser test (`// @module-tag integration`)**

```ts
const screen = await render(<YouTubeVideo videoId="dQw4w9WgXcQ" title="Demo" thumbnailKey={{ group: "a", imageKey: "x-abcdef12" }} />);
const button = screen.getByRole("button", { name: /Demo/ });
await expect.element(button).toBeVisible();
expect(document.querySelector("iframe")).toBeNull();
await button.click();
await expect.poll(() => document.querySelector("iframe")?.getAttribute("src")).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
```

Also assert that the wrapper's computed `background-image` contains `/a/x-abcdef12-960.avif`.

Run: `pnpm test:browser`
Expected: FAIL.

- [x] **Step 2: Implement with `react-lite-youtube-embed`**

Use the props `id`, `title`, `cookie={false}` (the non-deprecated form of `noCookie`) and `thumbnail={…}`. Import `react-lite-youtube-embed/dist/LiteYouTubeEmbed.css` in the component file. Add its `ignoreIssues` entry with the same reason comment as Task 12.

Run: `pnpm test:browser && pnpm static:knip`
Expected: PASS.

---

### Notes from implementing Phase 3 (2026-12-10)

Changed while implementing, to stay with allonfire or to fix a defect; the intent is unchanged:
- **Blur placeholder** (allonfire's `IMAGE.BLUR` and `blurDataUrlOf`): every manifest image entry carries `blurDataUrl`, a 16 px WebP data URL, and `MediaImage` shows it while the picture loads.
- **`MediaImage` has `AOFImage`'s props**: `sizes` is required and `lcp` sets `fetchPriority`, `loading` and the eager load, so callers cannot disagree. It stays a server component: the global `loaderFile` needs no function prop, and the manifest never reaches the browser.
- **`mediaImageEntry(group, key)`** (`src/features/media/utils/media-entry.ts`) is the one manifest lookup, shared by `MediaImage` and `YouTubeVideo`.
- **`YouTubeVideo` is a server component** that renders `LiteYouTube`, a `"use client"` wrapper (`react-lite-youtube-embed` ships no directive), so the manifest stays on the server.
- **`media:images` keeps audio-only groups**: the next manifest starts with every group's existing audio.
- **Sequential awaits are a `reduce` chain** (`scripts/media/utils/in-sequence.ts`, allonfire's form for `noAwaitInLoops`), never a `biome-ignore`.
- **The browser config** defines `process.env.__NEXT_IMAGE_OPTS` and aliases `next/image` to its ES build and `next/dist/shared/lib/image-loader` to the media loader, as Next's own build does for `images.loaderFile`.
- **No knip ignore is needed** for `MediaImage` and `YouTubeVideo`: their browser tests import them.
- **Dry run (Task 11 Step 3)**: 10 groups, 111 images, 423 AVIF files, about 434 MB in `.media/`, 5 min 40 s. The Model is Rocker (owner, 2026-12-10), so the ROCKER folder gives the group `rocker`.

---

## Phase 4: App shell parity with allonfire

Added 2026-12-10 at the user's request: "same scaffolding" means every app-level feature allonfire's apps (`$AOF/apps/laura`, `$AOF/apps/back-office`) have, ported the same way. An inventory of both apps found the list below; everything in it builds to static output. Left out, because they need a server, auth or a database: the session proxy, sign-in gate, signed-in frame, Node telemetry (`instrumentation.ts`), `cacheComponents`. Left out by decision: the **install hint** (the user chose a PWA without it, 2026-12-10), and the contact form (links only for now).

Every image is drawn from code at build time with `next/og` (Satori), as allonfire's are; the static `icon.svg`, `apple-icon.png` and `opengraph-image.png` from Task 9 are deleted. `public/favicon.ico` stays a file, as in allonfire. `pnpm build:worker` must stay under 3072 KiB gzipped after each task of this phase (`next/og` adds WebAssembly to the Worker).

### Task 14: Error pages, notices and the layout document

**Files:**
- Create: `src/app/global-error.tsx`, `src/app/[locale]/error.tsx`, `src/features/feedback/components/{error-notice,not-found-notice,notice-frame,notice-title,notice-stage}.tsx`, `src/features/feedback/utils/error-pages.tsx`, `src/features/metadata/utils/{app-metadata,page-metadata,page-title}.ts` and tests, `src/instrumentation-client.ts`, `src/shared/components/ui/button.tsx` (shadcn)
- Modify: `src/app/[locale]/layout.tsx`, `src/app/[locale]/not-found.tsx`, `it.json`, `en.json` (`Common.Error`, `Common.NotFound`, `Metadata.description`), `src/shared/styles/base.css` (safe-area gutters)
- Port:
  - `$AOF/packages/ui/src/features/feedback/utils/aof-error-pages.tsx`, `components/{aof-error-notice,aof-not-found-notice,aof-notice-title,aof-notice-stage}.tsx`;
  - `$AOF/apps/laura/src/features/errors/components/{error-notice,not-found-notice,ocean-notice-frame}.tsx` (the frame in SAE's look: the logo, the palette);
  - `$AOF/packages/ui/src/features/app/components/aof-locale-document.tsx` (without the query provider, nuqs, the install hint);
  - `$AOF/packages/core/src/features/next/metadata/utils/{aof-app-metadata,aof-page-metadata}.ts`, `$AOF/packages/core/src/features/metadata/utils/page-title.ts`;
  - `$AOF/packages/core/src/features/next/metadata/utils/aof-base-viewport.ts` (`viewportFit: "cover"`) and the safe-area gutters of `$AOF/packages/ui/src/styles/base.css`;
  - `$AOF/apps/laura/src/instrumentation-client.ts` and its `guardPerformanceMeasure`;
  - the `Common.Error` and `Common.NotFound` keys of `$AOF/packages/core/src/features/next/i18n/translations/{en,it}.json`.

- [x] **Step 1: Failing tests** for `pageTitle`, `appMetadata` (title template `%s · SAE Audio Devices`, description from `Metadata.description`, `metadataBase`) and `pageMetadata` (`og:url` per language), as allonfire's own tests for those files.
- [x] **Step 2: Port**, then the layout renders `LocaleDocument` (`html lang`, `translate="no"`, providers, the theme colour from Task 16 later). The not-found page renders `NotFoundNotice`; `error.tsx` renders `ErrorNotice` with Retry; `global-error.tsx` renders its own `html` and default-language text.
- [x] **Step 3: e2e**: an unknown path shows the not-found notice with status 404 in the URL's language (extends `e2e/routing.spec.ts`).

Run: `pnpm vitest run src/features && pnpm test:e2e --project=chromium`
Expected: PASS.

### Task 15: Images drawn from code

**Files:**
- Create:
  - `src/features/brand/utils/sae-logo-svg.ts` (the logo as SVG markup: `horizontal` and `square` layouts, `light`, `dark` and `auto` schemes), with tests;
  - `src/features/image/components/{brand-logo,share-card,icon-images,mark-image}.tsx`, `src/features/image/utils/app-images.tsx`;
  - `src/features/metadata/utils/{file-route,logo-route,image-fonts,page-information}.ts`;
  - `src/app/icon.tsx`, `src/app/apple-icon.tsx`, `src/app/logo/[file]/route.ts`, `src/app/[locale]/{opengraph-image,twitter-image}.tsx` and their `.alt.txt` siblings if allonfire has them.
- Delete: `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/[locale]/opengraph-image.png`, `src/app/[locale]/opengraph-image.alt.txt`.
- Modify: `src/shared/components/sae-logo.tsx` (renders from the shared path data), `METADATA` (`ICON`, `LOGO`, `SHARE_IMAGE`, `PATH`), `src/proxy.ts` and its test (skip `logo/`).
- Port: `$AOF/packages/design/src/brand/aof-logo.ts`, `$AOF/packages/ui/src/features/image/{components/aof-brand-logo.tsx,components/aof-share-card.tsx,utils/aof-app-images.tsx}`, `$AOF/packages/core/src/features/next/metadata/{components/aof-icon-images.tsx,components/mark-image.tsx,utils/file-route.ts,utils/aof-logo-route.ts}`, `$AOF/apps/laura/src/features/metadata/utils/{image-fonts,page-information}.ts`, `$AOF/apps/laura/src/app/{icon,apple-icon}.tsx`, `$AOF/apps/laura/src/app/[locale]/{opengraph-image,twitter-image}.tsx`, `$AOF/apps/laura/src/app/logo/[file]/route.ts`.
- Edits: the logo's path data is SAE's (the paths of today's `SaeLogo`); the square layout is the "SAE" letters only, as today's favicon; image fonts are Russo One and Poppins `.woff` from `@fontsource`, read with `fs` once per build (no `"use cache"`: `cacheComponents` is off).

- [x] **Step 1: Failing tests** as allonfire's for `aofLogoSvg` (each layout and scheme, `auto` carries a `prefers-color-scheme` rule) and `fileRoute` (a known name answers, an unknown one 404s).
- [x] **Step 2: Port and wire the routes.** The share card per language shows the logo, `SITE.NAME` and `Metadata.description`; `baseMetadata` names the share images explicitly, as `AOFBaseMetadata` does.
- [x] **Step 3: Measure the Worker.** Run: `pnpm build:worker`. Expected: under 3072 KiB gzipped. Measured: 2156 KiB (1006 KiB before `next/og`). If over, halt and ask: the fallback is to render the images once into committed files with the same code.

### Task 16: Manifest, install icons, iOS launch screens and the theme colour

**Files:**
- Create: `src/app/manifest.ts`, `src/app/manifest-icon/[icon]/route.ts`, `src/app/launch/[screen]/route.tsx`, `src/features/metadata/utils/{manifest,launch-screens,launch-screen-route}.ts` and tests, `src/features/theme/components/theme-color.tsx`
- Modify: `METADATA` (`LAUNCH`, `ICON.MANIFEST`, `PATH`), `baseMetadata` (`appleWebApp` with `startupImage`, `apple-mobile-web-app-capable`), `src/proxy.ts` and its test (skip `manifest-icon/`, `launch/`, `manifest.webmanifest`)
- Port: `$AOF/packages/core/src/features/next/metadata/utils/{aof-manifest,launch-screens,aof-launch-screen-route}.ts`, the `LAUNCH_DEVICES`, `ICON` and `PATH` entries of `$AOF/packages/core/src/features/metadata/constants/metadata.ts`, `$AOF/packages/ui/src/features/theme/components/aof-theme-color.tsx`, `$AOF/apps/laura/src/app/{manifest.ts,manifest-icon/[icon]/route.ts,launch/[screen]/route.tsx}`.

- [x] **Step 1: Failing tests** as allonfire's for the manifest (name, `display: "standalone"`, icons) and the launch-screen links (one per device, orientation and scheme).
- [x] **Step 2: Port and wire.** Run: `pnpm vitest run src/features && pnpm build:worker`. Expected: PASS, under 3072 KiB.

### Task 17: Service worker, Offline page and offline banner

**Files:**
- Create: `scripts/pwa/build-service-worker.ts` (the CLI), `scripts/pwa/utils/{service-worker-options,offline-fallback}.ts` and tests, `src/features/pwa/components/{pwa,service-worker,dev-resume,offline-notice,offline-banner,reload-button}.tsx`, `src/features/pwa/utils/reload-on-resume.ts`, `src/features/pwa/constants/pwa.ts`, `src/features/feedback/components/toaster.tsx`, `src/app/[locale]/offline/page.tsx`
- Modify: `package.json` (`build` runs the worker build after `next build`; dependencies `workbox-build`, `workbox-window`, `sonner`), `next.config.ts` (`experimental.useOffline`, `/sw.js` sent `no-cache, no-store, must-revalidate`), `.gitignore` (`public/sw.js`), `src/proxy.ts` and its test (skip `/<lang>/offline` and `sw.js`), `it.json`, `en.json` (`Common.Offline`)
- Port: `$AOF/packages/core/src/features/next/pwa/{utils/build-service-worker.ts,utils/offline-fallback.ts,utils/cli.ts,utils/reload-on-resume.ts,components/aof-service-worker.tsx,components/aof-dev-resume.tsx,components/aof-pwa.tsx}`, `$AOF/packages/ui/src/features/pwa/components/{aof-offline-notice,aof-offline-banner,aof-reload-button}.tsx`, `$AOF/packages/ui/src/features/feedback/components/aof-toaster.tsx`, `$AOF/apps/laura/src/app/[locale]/offline/page.tsx`. `AOFPwa` without the install hint.

- [x] **Step 1: Failing tests** as allonfire's for the service-worker options (precaches `.next/static` minus `._*` and `.ttf`, each language's Offline page, navigations `NetworkOnly` with the fallback) and `offlineFallback` (the URL's language, else the default).
- [x] **Step 2: Port and wire.** Run: `pnpm vitest run && pnpm build:worker`. Expected: PASS; `public/sw.js` exists after the build and is in the Worker's assets.

### Task 18: Head, PWA and safe-area e2e suites, favicon test, assets recap

**Files:**
- Create: `e2e/head.spec.ts`, `e2e/pwa.spec.ts`, `e2e/safe-area.spec.ts`, `src/app/tests/favicon.test.ts`
- Delete: `e2e/home.spec.ts`'s head and icon test (the head suite covers them)
- Port: `$AOF/packages/ui/src/features/app/tests/e2e/{head-suite,pwa-suite,safe-area-suite,app-pages}.ts` (as specs of this app, not a shared suite), `$AOF/apps/laura/src/shared/tests/favicon.test.ts`

- [x] **Step 1: Port the suites** with SAE's values: indexed robots on production only, the sitemap, both languages, every launch screen, the manifest icons, the share images with their alt, `sw.js` served `no-cache`, the Offline page in the URL's language when the network fails.
- [x] **Step 2: Run everything.** Run: `pnpm e2e`. Expected: PASS on every project.
- [x] **Step 3: The assets recap**, as allonfire's: render one-off HTML from the built routes (tab icon and favicon, iOS home screen, install icons, Android masks simulated, Android opening screen simulated, the six logo SVGs, both share cards, launch screens) to `public/assets-recap.png` (gitignored) and show it to the user.

---

## Phase 5: CI, deploy and guides

### Task 19: Stage scripts and CI

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/actions/setup/action.yml`
- Modify: `package.json`
- Port: `$AOF/.github/actions/setup/action.yml`, the job layout of `$AOF/.github/workflows/ci.yml`

**Interfaces:**
- Produces these scripts:
  - `static`: `pnpm static:lint && pnpm static:types && pnpm static:knip && pnpm static:knip-production && pnpm static:dupes && pnpm static:i18n && pnpm static:tailwind`
  - `check`: `pnpm static && pnpm test && pnpm e2e`

  `test`, `e2e` and `build` already exist.

- [x] **Step 1: Write the setup action and `ci.yml`**

`ci.yml` runs on `pull_request` to `dev`. Its jobs are `static`, `test`, `e2e` and `build`, each with `uses: ./.github/actions/setup` and then `pnpm <job>`, except that `build` runs `pnpm build:worker`, so every PR proves the Worker stays under 3 MiB gzipped (ADR 0004).
- The `e2e` job runs `pnpm exec playwright install --with-deps chromium webkit` first.
- Every job sets `SITE_URL: http://localhost:8787`, `SITE_INDEXING: unindexed`, `NEXT_PUBLIC_MEDIA_URL: https://media.invalid`.

The setup action: pnpm `9.1.1`, Node `24.21.0`, `pnpm install --frozen-lockfile`. As in allonfire, pnpm comes from `packageManager` and Node from `volta.node` in `package.json` (`node-version-file: package.json`); the `e2e` job caches the Playwright browsers and uploads the report on failure. `static` also runs `static:workflows` (actionlint in Docker, allonfire's script), and `ci-branch-gate.yml` takes allonfire's quoted `EXPECTED` values, which clear actionlint's SC2209.

- [x] **Step 2: Lint the workflows**

Run: `pnpm static:workflows`
Expected: no findings.

- [x] **Step 3: Run the whole gate as the pre-commit hook will**

Run: `pnpm check`
Expected: exit 0. This also proves the `.husky/pre-commit` line from Task 4.

### Task 20: Deploy workflow and the deployment guide

**Files:**
- Create: `.github/workflows/deploy.yml`, `docs/guides/deployment.md`

- [x] **Step 1: Write `deploy.yml`**

`on: push` to `test` and `prod`. One job, `deploy`:
- `environment: ${{ github.ref_name == 'prod' && 'production' || 'staging' }}`;
- `uses: ./.github/actions/setup`;
- `pnpm build:worker`, which fails before any upload when the Worker is too large;
- then `pnpm deploy:production` on `prod`, or `pnpm deploy:staging` on `test`.

The job `env`:
- `CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}`;
- `CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`;
- `SITE_URL: ${{ vars.SITE_URL }}`;
- `SITE_INDEXING: ${{ vars.SITE_INDEXING }}`;
- `NEXT_PUBLIC_MEDIA_URL: ${{ vars.MEDIA_URL }}`.

Run actionlint as in Task 19 Step 2.
Expected: no findings.

- [x] **Step 2: Write `docs/guides/deployment.md`**

Sections:
- **One-time Cloudflare setup**:
  1. `wrangler login`;
  2. `wrangler r2 bucket create sae-audio-media`;
  3. enable the bucket's public `r2.dev` URL in the dashboard;
  4. create an API token with *Workers Scripts: Edit* and *R2: Edit*;
  5. add the GitHub secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`;
  6. create the GitHub environments `staging` and `production`. Each gets the vars `SITE_URL` (its workers.dev URL), `SITE_INDEXING` (`unindexed` / `indexed`) and `MEDIA_URL` (the r2.dev URL).
- **Media**: `pnpm media:images`, then `pnpm media:upload`, then `pnpm media:audio <dir>`. Commit the manifest each time (ADR 0001). Old objects stay in R2.
- **Before going live**: the domain `sae-audio.it`, `media.sae-audio.it`, and Email Routing forwarding `info@sae-audio.it` to Sergio's mailbox are a later plan (spec, Non-goals). When the domain arrives, only `MEDIA_URL` and `SITE_URL` change.
- **If the proxy breaks on Workers**: follow ADR 0002's fallback.

- [x] **Step 3: Final gate**

Run: `pnpm check && pnpm build:worker && graphify update .`
Expected: exit 0.


## Documentation checked

- `AGENTS.md`: applied. New rules go into guides, the guide table gains rows, and the guides are written before any code (Task 2). The graph is refreshed after the code changes (Task 15 Step 3). Subagent prompts carry the graphify rule (plan header).
  > Before touching an area, read its guide. A new rule goes in its guide;
  > After modifying code, run `graphify update .` to keep the graph current
- `CLAUDE.md`: applied. It holds only the import, so every agent rule is edited in `AGENTS.md` (Task 2).
  > @AGENTS.md
- `docs/guides/tooling.md`: applied. The new guide rows go into `AGENTS.md`, never into `CLAUDE.md`, and the knip rule is added to this guide (Task 2).
  > Shared instructions go in `AGENTS.md`; each `CLAUDE.md` beside one is only `@AGENTS.md`.
- `CONTEXT.md`: applied. A folder of photos is a Model, and a Group is a Model's slug or `misc` (Global Constraints, Task 10).
  > One amplifier or cabinet design that SAE builds
- `docs/adr/0001-media-pipeline.md`: applied. The widths, the hashed names, the committed manifest and a loader that never imports the manifest (Tasks 10–12, 15).
  > The manifest has to be committed after every media run
  > It does not import the manifest, which keeps the manifest out of the client bundle.
- `docs/adr/0002-language-routing-through-proxy.md`: applied. The routing goes through `proxy.ts`, with the documented fallback as Task 6 Step 6.
  > If the proxy misbehaves on Workers, switch to the fallback:
- `docs/adr/0003-git-hooks-in-husky.md`: applied. All the hooks move into `.husky/` and the guard keeps its markers (Task 4).
  > It moved out of `.githooks/pre-push` and keeps its markers
- `docs/adr/0004-static-only-on-workers-free.md`: applied. `staticAssetsIncrementalCache`, no bindings, and a 3 MiB gzip check in deploy (Tasks 6, 15).
  > The incremental cache is the read-only `staticAssetsIncrementalCache`.
  > The Worker must stay under 3 MiB gzipped
- `docs/agents/domain.md`: applied. A departure from an ADR is surfaced and recorded in that ADR, never applied silently (Task 6 Step 6).
  > If your output contradicts an existing ADR, surface it explicitly rather than silently overriding
- `docs/guides/conventions.md`: applied. Every constant sits in its owner's nested object, the new owners are listed in the guide (Tasks 9–18), durations go through `UNIT`, and comments say what a thing does.
  > Constants are one nested object per owner
  > A duration or a size is written through `UNIT`
  > A comment says what a thing is or does, never which files use it today.
- `docs/guides/code-style.md`: applied. The wrappers take the wrapped component's props (MediaImage, the notices), and the compiler options shape the shadcn fixes (Tasks 12, 14).
  > takes the wrapped component's props
  > Write `?: string | undefined` where a caller can pass one.
- `docs/guides/testing.md`: applied. Tests sit in each feature's `tests/`, carry a tag, read copy from the translations, and the stage scripts are the ones the guide lists (Tasks 9–19).
  > Every check sits in one root command, the same on a Mac, in the
  > `pnpm check` runs `static`, `test` and `e2e` in order.
  > the translations JSON (`src/features/i18n/translations/*.json`) and `SITE`, never retyped.
- `docs/guides/deployment.md`: applied. Written in Task 20; the deploy workflow and the media steps match it, and the agent touches no Cloudflare account.
  > Done by Iso, by hand. An agent never runs these.
- `docs/content.md`: applied. The contacts in `SITE` (mail, WhatsApp, Instagram, Facebook) and the links-only decision (Tasks 9, 14).
  > phone: +39 328 9231104, also WhatsApp;
  > site's decision so far is links only, no forms (`docs/adr/0004`).
- `docs/brief.md`: applied. Showcase only, no cart; the domain and the mail forwarding wait for a later plan (spec, Non-goals; deployment guide).
  > ma a me non interessa farli con il carrellino, solo sito-vetrina.
- Not applicable: `docs/agents/README.md`, `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`. This plan files no issues and applies no triage labels.

## Compliance review

Reviewer: fresh subagent

- [x] `MEDIA.EXTENSION[kind]` was indexed with lower-case kinds against upper-case keys, and `ext: string` could not index `CONTENT_TYPE`. conventions.md, "The type comes from zod". Fixed: kinds and extensions now come from `z.enum`, with lower-case lookup keys and a discriminated `MediaSource` (Task 10).
- [x] `MediaImage` had a `priority` prop, which is deprecated in Next 16, and a closed prop list. code-style.md, "a deprecated API … Fix the use", and the wrapper-props rule. Fixed: it now takes `Omit<ImageProps, …> & { group; imageKey }` and spreads the rest (Task 12).
- [x] The sharp test was tagged `integration`. testing.md, "Integration tests need a running service". Fixed: it is now `unit`, and the guide line says so (Tasks 2, 11).
- [x] The guides were written last. AGENTS.md, "Before touching an area, read its guide". Fixed: the guides are now Task 2.
- [x] `ThemeProvider` took only `children`. allonfire's `aof-theme-provider.tsx` and the wrapper-props rule. Fixed: it is now ported as is (Task 7).
- [x] The 3 MiB check ran after the deploy and not at all in CI. ADR 0004, "The Worker must stay under 3 MiB gzipped". Fixed: `build:worker` checks the size in CI's `build` job and before every deploy (Tasks 6, 14, 15).
- [x] The knip accepts used `ignore`. allonfire tooling.md, the `ignoreIssues` rule. Fixed: they now use `ignoreIssues`, and the rule is added to this repo's `tooling.md` (Tasks 2, 12, 13).
- [x] The e2e tests typed raw statuses and headers. testing.md, "through core's `HTTP`". Fixed: a local `HTTP` constant replaces them (Tasks 5, 6).
- [x] The theme test retyped `rgb(13, 13, 13)`. testing.md, "asserted from `getComputedStyle` against the token". Fixed: the body is compared with the resolved `--background` token in both schemes (Task 7).
- [x] Fontsource contradicted the spec's hand-written `@font-face`. Fixed: the spec now records Fontsource as a builder's call.
- [x] `imageSizes` was not restricted. Spec, "deviceSizes/imageSizes restricted". Fixed: both are set to the fixed widths (Task 12).
- [x] The matcher dropped `twitter-image` without a word. Fixed: the spec now names it.
- [x] Bare numbers: the 5-minute timeout, the AVIF quality, the 960 thumbnail width, the 3 browser workers. conventions.md `UNIT` rule and code-style.md, named numbers. Fixed: they are now `UNIT.MS_PER_MINUTE`, `MEDIA.AVIF.QUALITY`, `MEDIA.SIZE.THUMBNAIL_PX` and `VITEST.BROWSER.*` (Tasks 6, 10, 12, 13).
- [x] `shadcn@latest`. allonfire design-system.md pins `shadcn@4.21.0`. Fixed (Task 7).
- [x] "group" was missing from the glossary. domain.md, "note it for `/domain-modeling`". Fixed: **Group** is added to `CONTEXT.md`.
- [x] The home page had two translated lines against the spec's one. Fixed: the `<h1>` is now `SITE.NAME` and only the tagline is translated (Task 5).
- [x] Subagent prompts lacked the graphify rule. AGENTS.md. Fixed: the plan header now carries it.

Second pass, after Phase 4 and 5 (reviewer: fresh subagent, on the whole uncommitted diff):

- [x] `knip.jsonc` accepted test-only exports file-wide. tooling.md, "An export only tests read is tagged `/** @internal */`, never accepted file-wide." Fixed: `slugify`, `pageOpenGraph`, `logoFile`, `manifestIcons`, `wranglerPutArgs` are `@internal`; only `r2-put.ts`'s `binaries` stays accepted.
- [x] `scripts/pwa/tests/build-service-worker.test.ts` was tagged `integration`. testing.md, "A test that runs sharp on a temporary folder is `unit`". Fixed: `unit`.
- [x] `e2e/head.spec.ts`, `e2e/theme.spec.ts` compared against `rgb(250, 250, 250)`, "Russo One", "Poppins". testing.md, "never against a retyped value". Fixed: `e2e/utils/token.ts` resolves `--background`, `--font-heading`, `--font-sans` through a probe.
- [x] `page-title.test.ts`, `sae-logo-svg.test.ts` retyped copy. testing.md, "never retyped". Fixed: `IT.Common.NotFound.title`, `SITE.NAME`.
- [x] `r2-put.test.ts`, `media-image-loader.test.ts` retyped `image/avif`, the cache header and the media URL. conventions.md, "A constant has one home". Fixed: `MEDIA.CONTENT_TYPE.avif`, `MEDIA.CACHE.CONTROL`, `VITEST.BROWSER.MEDIA_URL`.
- [x] `with-localized-not-found.ts` typed `_next`, `icon`, `apple-icon`. conventions.md, "A path is never a string literal, tests included: compose it." Fixed: `NEXT.ROOT`, `METADATA.PATH.ICON`, `METADATA.PATH.APPLE_ICON`.
- [x] Tests typed app paths (`/favicon.ico`, `/sw.js`, `/en`, …). Same rule. Fixed: composed from `METADATA.PATH`, `PWA.PATH`, `NEXT.STATIC.URL` and `e2e/utils/locale-path.ts`.
- [x] Bare sizes: HSTS `63072000`, `GZIP_KIB: 3072`, `300_000`. conventions.md, "A duration or a size is written through `UNIT`". Fixed: `UNIT.KIB_PER_MIB`, `UNIT.BYTES_PER_KB` added.
- [x] The theme colours were defined three times. conventions.md, "one definition". Fixed: `IMAGE.SHARE_CARD` and the logo read `METADATA.THEME_COLOR.COLOR`.
- [x] `sae-logo-svg.ts` held the logo's geometry and colours as loose constants plus an exported `SAE_LOGO_LOOK`. conventions.md, "In doubt, nest, and expand the owner that already exists". Fixed: `SAE_LOGO.LAYOUT` and `SAE_LOGO.SCHEME`.
- [x] Loose constants `MAX_WIDTH_MARK`, `X_DEFAULT`, `LARGEST_PRECACHED`, `WIDEST`, `"Europe/Rome"`, the `._` prefix. Same rule. Fixed: `MEDIA.SRC`, `METADATA.HREFLANG`, `PWA.LIMIT`, `SITE.TIME_ZONE`, a new `MACOS` owner; `WIDEST` inlined.
- [x] `TOAST` lived in `hooks/`, `OPTIONS` loose in the banner. conventions.md, "Only constants live in `constants/`". Fixed: `src/shared/constants/toast.ts`, the options inlined.
- [x] `WORKER`, `TOAST`, `MACOS` were not in the owners list. Fixed: listed in conventions.md.
- [x] "search engines may index/list". conventions.md, "reserve "may" for possibility". Fixed: "can".
- [x] Comments named their consumers. conventions.md, "never which files use it today". Fixed in `icon-image.tsx`, `logo-route.ts`, `launch-screen-route.ts`, `app-metadata.ts`, `toaster.tsx`, `vitest.ts`.
- [x] The `<body>` class list was copied into `error-pages.tsx`. code-style.md, a class list is never copied. Fixed: `SiteBody`.
- [x] `Toaster` and `YouTubeVideo` took no wrapped props. code-style.md, "takes the wrapped component's props". Fixed: both take and spread them.
- [x] `as Record<…>` casts in `indexed.ts` and `file-route.ts`. code-style.md, "Narrow instead of casting". Fixed: allonfire's `objectFromEntries`, with its test.
- [x] The `[...rest]` catch-all is rendered on demand. ADR 0004, "Every route is built ahead of time". Fixed: the exception is recorded in ADR 0004.
- [x] `media-kind-schema.ts` sat in `utils/`. conventions.md, "A schema stays beside its owner's file as `*-schema.ts`". Fixed: `constants/media-schema.ts`. The manifest schema stays in `utils/` beside its parser.
- [x] `src/proxy.test.ts` sat at `src/`. testing.md, "Tests sit beside what they test, in the feature's `tests/` folder". Fixed: `src/tests/proxy.test.ts`.
- [x] `ci.yml` cited Stages in `CONTEXT.md`. Fixed: it points at testing.md.
- [x] Stale allonfire text in `.husky/pre-push` (`.githooks`) and `biome.jsonc` (hono, pino, "each package"). ADR 0003. Fixed.
- [x] `static` runs actionlint in Docker, unlisted. testing.md, the Stages list. Fixed: listed in testing.md and code-style.md.


## Implementation Log
- Implemented: 2026-12-10T16:39:53Z
- Workspace: current-branch — feat/app-scaffolding
- Committed: no — awaiting user review
- Follow-ups after review (2026-12-10):
  - `public/favicon.ico` is redrawn as allonfire's is: the square `auto` logo rendered at 48 px by the repo's Playwright Chromium (dark scheme) from a scratchpad script, wrapped as a one-image ICO; the script stays out of the repo.
  - Next stays on 16.5.x, above allonfire's 16.3.6: `@opennextjs/cloudflare` 1.20.20 accepts only `next >=16.4.5` (raised after Next's October 14 security update), so 16.3.x cannot build the Worker. `package.json` now says `^16.5.1`.
  - `pnpm dev` serves on port 4100: allonfire's apps hold 3000–3400.
  - The amplifier Model is Rocker, not Rocket (owner): `assets-sergio/ROCKER` stays, its Group is `rocker`, and every doc says Rocker.
  - The home-screen label is `SITE.SHORT_NAME`, "Audio Devices", for the manifest's `short_name` and iOS's `apple-mobile-web-app-title`: a launcher cuts "SAE Audio Devices". The splash screen keeps `name`; Android draws its text.
  - Next 16.4.x and 16.5.x release notes checked against what the site uses (proxy, `useOffline`, root params, `next/og`, metadata routes, `generateStaticParams`, next/image with a custom loader): no breaking change for it. 16.4.5 carries seven security fixes, none in a feature the site uses (`use cache`, Cache Components, image optimization, Edge runtime).
  - `public/assets-recap.png` redrawn: the Chromium favicon and the short-name labels.
  - Media leaves R2: the owner will not add a payment method, which R2 requires. The AVIF and the audio are committed under `public/media/` and served as Workers static assets (free, no request limit), next/image keeps the custom loader with URLs under `/media/`. `pnpm media:upload`, the R2 put helper and `NEXT_PUBLIC_MEDIA_URL` are gone; `pnpm media:images` clears the old AVIF before writing; `public/_headers` keeps `/media/*` a year. ADR 0001, the deployment guide and the spec say so. The 434 MB measured in the dry run was the exFAT allocation; the AVIF weigh 55.6 MB.
