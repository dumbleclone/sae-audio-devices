/** What the e2e specs share. */
export const E2E = {
  /** Longer than any translation or Model name, ending in one unbreakable word. */
  LONG_TEXT: `${"molto lungo ".repeat(12)}${"x".repeat(60)}`,
  /**
   * Tags a test takes (`test(name, { tag }, ...)`). `CHROMIUM_ONLY`: the
   * WebKit projects leave it out, for what Playwright drives in Chromium only
   * (a page under a service worker reloaded offline, a drawn notch).
   */
  TAG: { CHROMIUM_ONLY: "@chromium-only" },
  VIEWPORT: {
    DESKTOP: { HEIGHT: 800, WIDTH: 1280 },
    /** The narrowest width a page must reflow to (WCAG 1.4.10). */
    NARROW: { HEIGHT: 640, WIDTH: 320 },
    /** An iPhone 12-14 held upright. */
    PHONE: { HEIGHT: 844, WIDTH: 390 },
    /** An iPhone 13 Pro Max turned sideways. */
    PHONE_LANDSCAPE: { HEIGHT: 428, WIDTH: 926 },
    /** A small phone turned sideways, browser bars taking their share. */
    SHORT: { HEIGHT: 340, WIDTH: 844 },
    /** `md`, where the header takes its menu back. */
    TABLET: { HEIGHT: 1024, WIDTH: 768 },
    /** A monitor on its side: Home's last two sections fit on it at once. */
    TALL: { HEIGHT: 2200, WIDTH: 1280 },
    /** A wide laptop: the desktop the hero and the header's width are drawn for. */
    WIDE: { HEIGHT: 900, WIDTH: 1440 },
  },
} as const;
