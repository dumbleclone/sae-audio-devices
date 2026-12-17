import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { inSequence } from "../scripts/media/utils/in-sequence";
import { ROUTE } from "../src/features/i18n/constants/route";
import { routing } from "../src/features/i18n/routing";
import { METADATA } from "../src/features/metadata/constants/metadata";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";
import { ADDRESS, appPages } from "./utils/safe-area";

const APP_DIR = fileURLToPath(new URL("../src/app", import.meta.url));
const WCAG = ["wcag2a", "wcag2aa", "wcag22aa"];

const isRouted = (path: string): path is keyof typeof routing.pathnames =>
  path in routing.pathnames;

/** A page's Italian address, filled in where its path has a param. */
const italian = (path: string) => {
  const filled = ADDRESS[path];
  if (filled !== undefined) {
    return filled;
  }
  return isRouted(path) ? address(path, "it") : path;
};

const PAGES = [
  ...appPages(APP_DIR).map(italian),
  address(ROUTE.HOME.PATH, "en"),
  address(ROUTE.AMPLIFIERS.MODEL.PATH, "en", { model: "ultraphonix" }),
];

// Still, so every word is on screen to be measured, none mid-fade.
test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const path of PAGES) {
  for (const colorScheme of Object.values(METADATA.COLOR_SCHEME)) {
    test(`${path} passes axe in the ${colorScheme} scheme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(WCAG)
        .analyze();
      expect(
        violations.map(({ id, nodes }) => ({
          id,
          where: nodes.map(({ target }) => target.join(" ")),
        }))
      ).toEqual([]);
    });
  }

  test(`${path} reflows at 320px with its headings in order`, async ({
    page,
  }) => {
    const { HEIGHT, WIDTH } = E2E.VIEWPORT.NARROW;
    await page.setViewportSize({ height: HEIGHT, width: WIDTH });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const { levels, overflow } = await page.evaluate(() => ({
      levels: [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
        (heading) => Number(heading.tagName.slice(1))
      ),
      overflow:
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    }));
    expect(overflow).toBeLessThanOrEqual(0);
    const skipped = levels.filter(
      (level, index) => index > 0 && level > (levels[index - 1] ?? 0) + 1
    );
    expect(skipped).toEqual([]);
  });
}

/** More Shift+Tab presses than a page has controls. */
const MOST_STOPS = 40;

/**
 * Is the focused control the topmost thing where it stands, not covered?
 * `pansToFields`: WebKit's iPhone never scrolls the page to a focused text
 * field, since iOS pans to it as its keyboard opens, which Playwright does
 * not draw; such a field is left out there. WebKit scrolls to a focused
 * field a frame after the focus, so a covered control is checked again two
 * frames later. Only then: in CI, Linux WebKit draws without a GPU and a
 * frame can take a second, which 40 stops cannot each afford.
 */
const focusClear = async (pansToFields: boolean) => {
  const clear = () => {
    const focused = document.activeElement;
    if (!focused || focused === document.body) {
      return true;
    }
    if (pansToFields && focused.matches("input, textarea")) {
      return true;
    }
    const { height, left, top, width } = focused.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);
    return focused.contains(hit);
  };
  if (clear()) {
    return true;
  }
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  return clear();
};

for (const path of [
  address(ROUTE.HOME.PATH, "it"),
  address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", { model: "ultraphonix" }),
]) {
  test(`${path} never hides the focus under the header`, async ({
    browserName,
    isMobile,
    page,
  }) => {
    await page.goto(path);
    // Backwards is the hard way: each stop is scrolled in from the top.
    await page.getByRole("contentinfo").getByRole("link").last().focus();
    const stops = Array.from({ length: MOST_STOPS }, (_, stop) => stop);
    const covered = await inSequence(stops, async () => {
      await page.keyboard.press(
        browserName === "webkit" ? "Alt+Shift+Tab" : "Shift+Tab"
      );
      return (await page.evaluate(
        focusClear,
        browserName === "webkit" && isMobile
      ))
        ? null
        : page.evaluate(() => document.activeElement?.textContent ?? "");
    });
    const hidden = covered.filter((name) => name !== null);
    expect(hidden).toEqual([]);
  });
}
