import { fileURLToPath } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { E2E } from "./constants/e2e";
import {
  appRoutes,
  notch,
  outsideSafeArea,
  SAFE_AREA,
  type SafeAreaInsets,
} from "./utils/safe-area";

// allonfire's safe-area suite (packages/ui/.../e2e/safe-area-suite.ts):
// every page, found from `src/app` (a new one joins on its own), keeps its
// text and controls inside the safe area on a notched phone held upright and
// turned sideways. There is no sign-in and no menu drawer here.

const APP_DIR = fileURLToPath(new URL("../src/app", import.meta.url));
/** Each page's address, under the default language (`/[locale]` dropped). */
const LOCALE = /^\/\[locale\]/;
/** An address for each page whose path has a param; a new one fails until it has its own here. */
const ADDRESS: Readonly<Record<string, string>> = {
  "/[...rest]": "/nowhere",
};

const SCREENS = [
  {
    insets: SAFE_AREA.INSETS.UPRIGHT,
    name: "upright",
    size: E2E.VIEWPORT.PHONE,
  },
  {
    insets: SAFE_AREA.INSETS.SIDEWAYS,
    name: "sideways",
    size: E2E.VIEWPORT.PHONE_LANDSCAPE,
  },
] as const;

const CHROMIUM = { tag: E2E.TAG.CHROMIUM_ONLY };
const NAVIGATING = ["the page is still navigating"];
const outside = (page: Page, insets: SafeAreaInsets) =>
  outsideSafeArea(page, insets).catch(() => NAVIGATING);

const pages = appRoutes(APP_DIR).map(
  ({ path }) => path.replace(LOCALE, "") || "/"
);

test("finds the site's pages", CHROMIUM, () => {
  expect(pages).toContain("/");
});

for (const { insets, name, size } of SCREENS) {
  for (const path of pages) {
    test(
      `${path} keeps clear of the notch ${name}`,
      CHROMIUM,
      async ({ page }) => {
        const address = path.includes("[") ? ADDRESS[path] : path;
        expect(address, `no address for ${path} in ADDRESS`).toBeDefined();
        await page.setViewportSize({ height: size.HEIGHT, width: size.WIDTH });
        await notch(page, insets);
        await page.goto(address ?? path);
        await expect.poll(() => outside(page, insets)).toEqual([]);
      }
    );
  }
}
