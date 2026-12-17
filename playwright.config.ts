import { defineConfig, devices } from "@playwright/test";
import { E2E } from "./e2e/constants/e2e";
import { UNIT } from "./src/shared/constants/units";

/**
 * Where `pnpm preview` serves the Worker build. Not wrangler's default 8787,
 * which other local tools often hold.
 */
const PREVIEW_URL = "http://localhost:8790";

const ci = Boolean(process.env.CI);

/** What Playwright drives in Chromium only: WebKit's projects skip it. */
const CHROMIUM_ONLY = new RegExp(E2E.TAG.CHROMIUM_ONLY);

/**
 * allonfire's e2e preset, reduced to one site with no API: every spec runs
 * against the Worker build, once per browser and phone.
 */
export default defineConfig({
  expect: { timeout: 15 * UNIT.MS_PER_SECOND },
  forbidOnly: ci,
  fullyParallel: true,
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      grepInvert: CHROMIUM_ONLY,
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
    {
      grepInvert: CHROMIUM_ONLY,
      name: "mobile-safari",
      use: { ...devices["iPhone 15"] },
    },
  ],
  reporter: ci ? [["github"], ["html", { open: "never" }]] : "list",
  // A flaky spec passes as "flaky" with its trace saved instead of failing.
  retries: 2,
  testDir: "./e2e",
  testIgnore: "**/._*",
  // An Italian visitor by default: the proxy sends a browser that prefers
  // another language to it on the first visit (routing.spec.ts covers that).
  use: { baseURL: PREVIEW_URL, locale: "it-IT", trace: "on-first-retry" },
  webServer: {
    command: "pnpm preview",
    reuseExistingServer: !ci,
    timeout: 5 * UNIT.MS_PER_MINUTE,
    url: PREVIEW_URL,
  },
});
