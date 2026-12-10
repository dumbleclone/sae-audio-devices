/** What the e2e specs share. */
export const E2E = {
  /**
   * Tags a test takes (`test(name, { tag }, ...)`). `CHROMIUM_ONLY`: the
   * WebKit projects leave it out, for what Playwright drives in Chromium only
   * (a page under a service worker reloaded offline, a drawn notch).
   */
  TAG: { CHROMIUM_ONLY: "@chromium-only" },
  VIEWPORT: {
    /** An iPhone 12-14 held upright. */
    PHONE: { HEIGHT: 844, WIDTH: 390 },
    /** An iPhone 13 Pro Max turned sideways. */
    PHONE_LANDSCAPE: { HEIGHT: 428, WIDTH: 926 },
  },
} as const;
