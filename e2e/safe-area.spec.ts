import { fileURLToPath } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import { E2E } from "./constants/e2e";
import {
  ADDRESS,
  appPages,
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

const pages = appPages(APP_DIR);

test("finds the site's pages", CHROMIUM, () => {
  expect(pages).toContain("/");
});

test("the footer ends above the home indicator", CHROMIUM, async ({ page }) => {
  const { HEIGHT, WIDTH } = E2E.VIEWPORT.PHONE;
  const insets = SAFE_AREA.INSETS.UPRIGHT;
  await page.setViewportSize({ height: HEIGHT, width: WIDTH });
  await notch(page, insets);
  await page.goto("/");
  const links = page.getByRole("contentinfo").getByRole("link");
  await links.last().scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    window.scrollTo({ behavior: "instant", top: document.body.scrollHeight })
  );
  const box = await links.last().boundingBox();
  // Whole pixels: a fraction of layout rounding is not under the indicator.
  expect(
    Math.floor((box?.y ?? HEIGHT) + (box?.height ?? 0))
  ).toBeLessThanOrEqual(HEIGHT - insets.bottom);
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
