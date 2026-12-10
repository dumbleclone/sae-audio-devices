# Tooling

## Any coding agent

Shared instructions go in `AGENTS.md`; each `CLAUDE.md` beside one is only
`@AGENTS.md`. Skills live in `.claude/skills/`; `.agents/skills` is a symlink to
it, where Codex and other agents look. Only Claude Code reads
`.claude/settings.json` and `.claude/agents/`.

## Library docs

For Next.js, read the docs that ship with the installed version first:
`node_modules/next/dist/docs/`. They match the exact `next` in the lockfile.
Use Context7 when they do not cover the question.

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
