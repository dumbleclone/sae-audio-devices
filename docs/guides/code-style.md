# Code style

TypeScript, React and CSS rules that no linter enforces. Constants and their
shape: `conventions.md`. Adapted from allonfire's `code-style.md`.

## What the tools enforce

- **Biome** (`biome.jsonc`): the Ultracite presets (core, react, next, vitest,
  type-aware), plus `noFloatingPromises`, `noMisusedPromises`,
  `useExhaustiveSwitchCases`, `noReExportAll`, `noExcessiveLinesPerFile`,
  `useMaxParams` and `noImplicitCoercions`. `noProcessEnv` is off only in the
  files its override lists: environment files, configs, scripts, tests and
  e2e.
- **Running them:** `pnpm static:fix` writes fixes and `pnpm static:lint`
  checks. Both use the repo's pinned versions, never `pnpm dlx ultracite`.
- **oxlint** (`.oxlintrc.json`): only `typescript/no-deprecated`, type-aware.
  It ignores the generated shadcn code and the agent skills.
- **actionlint** (`pnpm static:workflows`): the GitHub workflows, with
  ShellCheck on their `run` scripts, in Docker as allonfire runs it.
- **TypeScript** (`tsconfig.json`): `strict` plus the options below, each
  catching what the others do not.

## Compiler options

- **`noUncheckedIndexedAccess`**: `arr[i]` and `record[key]` read as `T | undefined`.
- **`exactOptionalPropertyTypes`**: `{ a?: string }` means "absent or a string", never an explicit `undefined`. Write `?: string | undefined` where a caller can pass one.
- **`noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`**: an overriding method says `override`, a function that returns on some paths returns on all, and a non-empty `case` ends in `break`, `return` or `throw`.
- **`noUnusedLocals`, `noUnusedParameters`, `allowUnreachableCode: false`, `allowUnusedLabels: false`**: an intentionally unused parameter starts with `_`.
- **`verbatimModuleSyntax`**: a type-only import says `import type`.
- **`erasableSyntaxOnly`**: no `enum`, `namespace` or parameter properties.
- **`noUncheckedSideEffectImports`, `moduleDetection: "force"`, `isolatedModules`**: `import "./x"` must resolve, and every file is a module that compiles on its own.

## TypeScript

- Names say what a value means. A number with a meaning is a named constant (`conventions.md`, Constants).
- Return early instead of nesting, and give a complex condition a boolean with a name.
- A thrown `Error` says what failed. A `catch` handles or reports, never only rethrows.
- Name files kebab-case. A type-only test ends in `.test-d.ts`.
- **Narrow instead of casting**, in this order:
  1. a type guard;
  2. `schema.parse()` for anything from outside (JSON, responses, env);
  3. `as const satisfies Record<K, V>` for lookup tables;
  4. `as const` for template literals.
- Never add a `biome-ignore`. Restructure until the rule passes, and ask the owner when it truly cannot.
- A deprecated API (oxlint `typescript/no-deprecated`) is fixed, never silenced. A deprecated name that a library's own type still requires goes in the rule's `allow` list, with the reason.

## React

- **Accessible and keyboard-navigable, always.** A widget that opens, closes,
  selects or floats is a shadcn component (`src/shared/components/ui/`), which
  brings its ARIA and keys, not one written here.
- Use semantic elements (`button`, `nav`, `footer`) before a `div` with a role. Headings go down one level at a time, and `alt` text says what the picture shows.
- **A component that wraps another** takes the wrapped component's props (`ComponentProps<typeof X>` or the library's props type, minus what it sets itself), plus only the few it adds, and spreads the rest (`{...props}`).
- Default to Server Components. Never write a single all-in-one `Providers` component.
- Motion is CSS, behind `motion-safe:` where it is not essential.
- Every `<img>` or `<Image>` gets `width` and `height`, or `fill` inside a sized box, so nothing shifts as it loads.

## CSS

- **Text from the catalog or translations cannot break a layout.** A card's
  title is two lines at most (`ClampedText`) and holds that height where
  something sits under it; its paragraph is clamped at four or five lines
  (`line-clamp-*`).
- **A class is never a constant.** Tailwind classes are written inline in
  `cn(...)`, or in a `cva` when they have states or a second reader. Never
  `const BADGE = "sm:h-7 ..."`, and never a class list copied from one
  component to another.
- **Tailwind classes use their canonical spelling**: `pnpm tailwind:fix`
  rewrites them, and `pnpm static:tailwind` checks them.
- **iOS Safari:** set `WebkitBackdropFilter` beside `backdropFilter`, mix
  colours `in srgb` rather than `oklch`, and do not trust viewport units.
- **Scroll animations** sit inside `@supports (animation-timeline: view())` and
  `prefers-reduced-motion: no-preference`, over base styles that are the
  complete still page. Write the animation in longhands
  (`animation-duration: auto`, `-fill-mode`, `-timing-function`, then
  `animation-timeline`): the minifier turns a nameless `animation: linear both`
  into `animation: none`.
