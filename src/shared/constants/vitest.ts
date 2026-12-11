import { UNIT } from "./units";

/** The test runners' own values. */
export const VITEST = {
  BROWSER: {
    /** The browser test files: a component rendered in a real browser. */
    FILES: "**/*.browser.test.{ts,tsx}",
    LIMIT: {
      /**
       * How many test files each browser runs at once. Vitest's default
       * (cores minus one per browser) crowds a many-core Mac until tests
       * pass their time limit.
       */
      MAX_WORKERS: 3,
    },
    TIMEOUT: {
      /** How long a browser test waits for the page; a passing wait ends early. */
      POLL_MS: 10 * UNIT.MS_PER_SECOND,
    },
  },
} as const;
