# Tooling

## Any coding agent

Shared instructions go in `AGENTS.md`; each `CLAUDE.md` beside one is only
`@AGENTS.md`. Skills live in `.claude/skills/`; `.agents/skills` is a symlink to
it, where Codex and other agents look. Only Claude Code reads
`.claude/settings.json` and `.claude/agents/`.

## Design

The `impeccable` skill (`.claude/skills/impeccable`) owns design work. It reads
`PRODUCT.md` (who the site is for) and `DESIGN.md` (the look), both at the root.

Its launcher (`scripts/impeccable`) downloads and runs a binary on first use.
Run it only once you have decided to trust that download; the reference files
work without it.

## Library docs

For Next.js, read the docs that ship with the installed version first:
`node_modules/next/dist/docs/`. They match the exact `next` in the lockfile.
Use Context7 when they do not cover the question.

## Framework skills

Before implementing anything in Next.js or React, check these for a guide that
covers it and follow it: `vercel-react-best-practices` and
`vercel-composition-patterns` for React, the `next-*` skills for caching,
prefetching, the dev loop, bundle size and slowness.

Pinned in `skills-lock.json`, restored with
`npx skills@1.7.6 experimental_install` (a later CLI rewrites the lock as
version 2 and empties the other skills' hashes):

- Vercel: `vercel-react-best-practices`, `vercel-composition-patterns`,
  `web-design-guidelines`, `vercel-react-view-transitions`,
  `writing-guidelines`.
- Next.js: `next-dev-loop`, `next-cache-components-adoption`,
  `next-cache-components-optimizer`, `next-partial-prefetching-adoption`,
  `next-partial-prefetching-optimizer`, `next-bundle-optimizer`,
  `next-performance`. Taken from the tag of the installed `next`, so a `next`
  bump re-takes them:

  ```bash
  npx --yes skills@1.7.6 add 'vercel/next.js#v<next version>' -a claude-code -y \
    -s next-dev-loop next-cache-components-adoption next-cache-components-optimizer \
    next-partial-prefetching-adoption next-partial-prefetching-optimizer \
    next-bundle-optimizer next-performance
  ```

- scroll-craft: copied from `nateherkai/scroll-craft` (MIT) at `75d81f7`,
  not in `skills-lock.json`. Take its method (journey, layers, verification),
  not its engine: the site stays CSS only. `scripts/kie.mjs` calls a paid API
  (kie.ai), so do not run it; images come from Google AI Studio
  (`docs/design/ai-prompts.md`).
- impeccable: installed with
  `npx impeccable install --providers=claude --scope=project`, not in
  `skills-lock.json`.

## exFAT volume

The repo lives on an exFAT drive, where macOS writes a `._<name>` sidecar next
to every file it touches.
- The `dev` and `build` scripts delete `._*` under `.next` before starting.
- Vitest, Playwright, oxlint and jscpd ignore `**/._*`.
- The media scripts skip names that start with `._`.
- A new tool that scans directories needs the same exclusion.

## knip and jscpd

- **`pnpm static:knip`** reports unused files, exports, dependencies and
  binaries.
- **`pnpm static:knip-production`** (`knip --production`) reads only
  production code, so it also finds what only tests use.
- **`pnpm static:dupes`** (jscpd) exits 1 on any clone.

**Read a hit** by finding its readers first: an export with none is deleted;
one read only in its own file loses `export`; a dependency an import needs at
runtime moves to `dependencies`.

**Accept a hit** only when it is not dead code: an export kept for a page not
built yet, a shadcn component, a config file's import. The accept is an
`ignoreIssues` entry in `knip.jsonc` for one file, with only the issue types it
has, and a `//` reason right above it. Never a whole folder.

**An export only tests read** is tagged `/** @internal */`, never accepted
file-wide.

A jscpd clone is merged. One kept on purpose sits between
`jscpd:ignore-start` and `jscpd:ignore-end` comments whose first line says why.
