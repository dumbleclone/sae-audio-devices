# Testing

Test layers, tags, e2e and the pre-commit hook. Adapted from allonfire's
`testing.md`. This site has no database, API or services, so those parts are
gone.

## Layers

- **Where tests live.** Tests sit beside what they test, in the feature's
  `tests/` folder (`src/features/<feature>/**/tests/`), or in
  `shared/<kind>/tests/` for shared helpers. Media scripts' tests live in
  `scripts/media/tests/`. A test that runs sharp on a temporary folder is
  `unit`, as allonfire's image tests are.
- **Globals and tags.** Vitest runs with globals, so there is no
  `from "vitest"` import. Every test file's first line is
  `// @module-tag unit` or `// @module-tag integration`; a file with neither
  fails (`vitest.setup.ts`). Integration tests need a running service and are
  named `*.integration.test.ts`. Type tests (`*.test-d.ts`) take no tag.
- **Unit and integration** tests run in Node (`vitest.config.ts`):
  `pnpm test`, `pnpm test:unit`, `pnpm test:integration`.
- **Browser tests** (`*.browser.test.tsx`, tagged `integration`) render one
  client component in real Chromium and WebKit (`vitest.browser.config.ts`,
  `pnpm test:browser`).
  - Each browser runs at most `VITEST.BROWSER.LIMIT.MAX_WORKERS` files at once.
  - `expect.element`, `expect.poll` and `vi.waitFor` wait up to
    `VITEST.BROWSER.TIMEOUT.POLL_MS`, so a test sets no `timeout` of its own
    unless the time is what it checks.
- **e2e** tests are Playwright's, under `e2e/`. They run against the Worker
  build served by `pnpm preview` (`playwright.config.ts`), once per project:
  `chromium`, `webkit`, `mobile-chrome` (Pixel 7) and `mobile-safari`
  (iPhone 15). WebKit is Safari's engine, not Safari itself.

## What a test asserts

- **Statuses and headers** are written through `HTTP` (`src/shared/constants/http.ts`), never as numbers or strings.
- **Copy** is read from its source: the translations JSON (`src/features/i18n/translations/*.json`) and `SITE`, never retyped.
- **Markup tests** assert roles, text and attributes a visitor depends on, never Tailwind class strings.
- **A look a visitor sees** (a colour, a font, a size) is asserted from `getComputedStyle` against the token it should wear, never against a retyped value.

## Stages and the hook

- **Stages.** Every check sits in one root command, the same on a Mac, in the
  hook and in CI:
  - `pnpm static`: lint, types, knip in both modes, jscpd, i18n, Tailwind,
    and actionlint on the workflows (`static:workflows`, in Docker, so the
    hook needs Docker running);
  - `pnpm test`;
  - `pnpm e2e`: the browser tests, then Playwright;
  - `pnpm build:worker`: the Worker build plus the 3 MiB check.

  `pnpm check` runs `static`, `test` and `e2e` in order.
- **The pre-commit hook** (`.husky/pre-commit`) runs lint-staged on the staged
  files (Tailwind classes, then Biome's fixes), then `pnpm check`.
- **The deprecated-API rule.** oxlint runs one rule, `typescript/no-deprecated`:
  a deprecated API fails `pnpm static:lint`. Fix the use, never silence it.

## Next to a running dev server

Never delete `.next` while `pnpm dev` runs: `.next/dev` is the server's, and
every page then answers 500 until it is restarted. A build that fails with
`ENOENT` on a `._` sidecar needs only `rm -rf .next/server .next/standalone`.
