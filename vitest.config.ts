import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";
import { UNIT } from "./src/shared/constants/units";
import { VITEST } from "./src/shared/constants/vitest";

/**
 * allonfire's shared Vitest preset and its app helper, flattened into one
 * config. `@/` mirrors the tsconfig path alias. Next's tsconfig keeps JSX as
 * written (`preserve`), so vitest is told to compile it. next-intl imports
 * `next/navigation` without an extension, which only a bundler resolves, so
 * vite processes it instead of Node.
 */
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // Only `--coverage` turns it on.
    coverage: {
      include: ["src/**/*.ts", "scripts/**/*.ts"],
      reporter: ["text-summary", "html", "lcov"],
    },
    exclude: [
      ...configDefaults.exclude,
      // macOS writes `._name` AppleDouble twins on non-APFS volumes, and
      // vitest would collect `._app.test.ts` as a test file.
      "**/._*",
      // Playwright owns these.
      "e2e/**",
      // The browser config runs these (vitest.browser.config.ts).
      VITEST.BROWSER.FILES,
    ],
    // `describe`, `it`, `expect`, `vi` without an import.
    globals: true,
    passWithNoTests: true,
    // Every spy, stubbed env and stubbed global is undone before the next test.
    restoreMocks: true,
    server: { deps: { inline: ["next-intl"] } },
    setupFiles: ["./vitest.setup.ts"],
    // Console output from passing tests is noise.
    silent: "passed-only",
    // Every file starts with `// @module-tag unit` or `// @module-tag
    // integration`; vitest.setup.ts fails a test that has neither.
    tags: [
      {
        description: "Needs nothing running: passes on a fresh checkout.",
        name: "unit",
      },
      {
        description: "Needs a running service or a real browser.",
        name: "integration",
        timeout: 30 * UNIT.MS_PER_SECOND,
      },
    ],
    typecheck: { exclude: [...configDefaults.typecheck.exclude, "**/._*"] },
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
