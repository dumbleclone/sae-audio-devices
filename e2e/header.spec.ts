import { expect, test } from "@playwright/test";
import { CATALOG } from "../src/features/catalog/constants/catalog";
import { ROUTE } from "../src/features/i18n/constants/route";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { ANCHOR } from "../src/shared/constants/anchor";
import { SITE } from "../src/shared/constants/site";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

const LAYOUT = /\b(all|top|left|right|bottom|width|height)\b/;
const DARK_CLASS = /\bdark\b/;
const HOME = address(ROUTE.HOME.PATH, "it");
const LAB = address(ROUTE.LAB.PATH, "it");
const HOME_CONTACT = `${HOME}#${ANCHOR.CONTACT}`;
const SIZE = {
  desktop: {
    height: E2E.VIEWPORT.DESKTOP.HEIGHT,
    width: E2E.VIEWPORT.DESKTOP.WIDTH,
  },
  phone: {
    height: E2E.VIEWPORT.PHONE.HEIGHT,
    width: E2E.VIEWPORT.PHONE.WIDTH,
  },
};

/** The Models a menu lists under Amplifiers, accessory included. */
const AMPLIFIERS = CATALOG.SLUG.map((slug) => CATALOG.MODEL[slug]).filter(
  ({ kind }) => CATALOG.SECTION_OF[kind] === CATALOG.SECTION.AMPLIFIERS
);

test("the browser is not sent the catalog for its menus", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text());
    }
  });
  await page.goto(LAB, {
    waitUntil: "networkidle",
  });
  const sent = [await page.content(), ...(await Promise.all(scripts))];
  const { power } = CATALOG.MODEL.rocker.specs;
  expect(scripts.length).toBeGreaterThan(0);
  expect(sent.filter((text) => text.includes(power))).toEqual([]);
});

test("the header stays out of the photo morph", async ({ page }) => {
  await page.goto(HOME);
  await expect(page.getByRole("banner")).toHaveCSS(
    "view-transition-name",
    "site-header"
  );
});

test.describe("on a desktop", () => {
  test.use({ viewport: SIZE.desktop });

  test("the Amplifiers menu works from the keyboard", async ({ page }) => {
    await page.goto(HOME);
    const banner = page.getByRole("banner");
    const trigger = banner.getByRole("button", { name: IT.Nav.amplifiers });
    await trigger.focus();
    await page.keyboard.press("Enter");

    // Home's cards link to the same Models: only the open menu is asked.
    const menu = page.locator('[data-slot="navigation-menu-content"]');
    expect(AMPLIFIERS).toHaveLength(6);
    await Promise.all(
      AMPLIFIERS.map(({ name }) =>
        expect(menu.getByRole("link", { name })).toBeVisible()
      )
    );
    await expect(
      menu
        .getByRole("list", { name: IT.Kind.accessory })
        .getByRole("link", { name: CATALOG.MODEL.dumblelator.name })
    ).toBeVisible();

    // Only transform and opacity move (plus colour on hover).
    const moving = await page
      .locator(
        '[data-slot^="navigation-menu"], :has(> * > [data-slot="navigation-menu-content"]), :has(> * > * > [data-slot="navigation-menu-content"])'
      )
      .evaluateAll((all) =>
        all
          .map((element) => getComputedStyle(element))
          .filter((style) => style.transitionDuration !== "0s")
          .map((style) => style.transitionProperty)
      );
    expect(moving.filter((property) => LAYOUT.test(property))).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("the current page is marked and the logo goes home", async ({
    page,
  }) => {
    await page.goto(LAB);
    const banner = page.getByRole("banner");
    await expect(
      banner.getByRole("link", { name: IT.Nav.lab })
    ).toHaveAttribute("aria-current", "page");
    await expect(banner.getByRole("link", { name: SITE.NAME })).toHaveAttribute(
      "href",
      HOME
    );
  });

  test("the language link keeps the page", async ({ page }) => {
    await page.goto(LAB);
    await expect(
      page.getByRole("link", { name: IT.Nav.otherLanguage })
    ).toHaveAttribute("href", address(ROUTE.LAB.PATH, "en"));
  });

  test("the language link keeps the Model", async ({ page }) => {
    const model = { model: "ultraphonix" };
    await page.goto(address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", model));
    await expect(
      page.getByRole("link", { name: IT.Nav.otherLanguage })
    ).toHaveAttribute(
      "href",
      address(ROUTE.AMPLIFIERS.MODEL.PATH, "en", model)
    );
    // And there and back again.
    await page.getByRole("link", { name: IT.Nav.otherLanguage }).click();
    await expect(page).toHaveURL(
      address(ROUTE.AMPLIFIERS.MODEL.PATH, "en", model)
    );
    // The page is the English one before the way back is taken: a click made
    // while the first change is still under way is lost.
    const back = page.getByRole("link", { name: EN.Nav.otherLanguage });
    await expect(back).toBeVisible();
    await back.click();
    await expect(page).toHaveURL(
      address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", model)
    );
    await expect(
      page.getByRole("link", { name: IT.Nav.otherLanguage })
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      CATALOG.MODEL.ultraphonix.name
    );
  });

  test("the language link loads the page anew, never half of it", async ({
    page,
  }) => {
    const model = { model: "ultraphonix" };
    // Italian is at `/`, so the way back from `/en` goes through a redirect, and
    // a navigation inside the page that follows one could keep the English
    // header under the Italian page.
    await page.goto(address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", model));
    await page.getByRole("link", { name: IT.Nav.otherLanguage }).click();
    await page.waitForURL(address(ROUTE.AMPLIFIERS.MODEL.PATH, "en", model));
    await page.evaluate(() => {
      Object.assign(window, { stillHere: true });
    });
    await page.getByRole("link", { name: EN.Nav.otherLanguage }).click();
    await page.waitForURL(address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", model));
    await expect(page.locator("html")).toHaveAttribute("lang", "it");
    expect(await page.evaluate(() => "stillHere" in window)).toBe(false);
  });

  test("one press flips the theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(HOME);
    await page.getByRole("button", { name: IT.Nav.theme.label }).click();
    await expect(page.locator("html")).toHaveClass(DARK_CLASS);
  });
});

test.describe("on a desktop, the menu's Contact entry", () => {
  test.use({ viewport: SIZE.desktop });

  test("lands on Home's Contact, never marked current", async ({ page }) => {
    await page.goto(LAB);
    const entry = page
      .getByRole("banner")
      .getByRole("link", { name: IT.Nav.contact });
    // Never marked current: it leads to a part of Home, not a page.
    await expect(entry).not.toHaveAttribute("aria-current", "page");
    await entry.click();
    await expect(page).toHaveURL(HOME_CONTACT);
    await expect(
      page.getByRole("heading", { name: IT.Contact.title })
    ).toBeInViewport();
  });

  test("lands there again after the visitor scrolled away", async ({
    page,
  }) => {
    await page.goto(HOME);
    const entry = page
      .getByRole("banner")
      .getByRole("link", { name: IT.Nav.contact });
    const heading = page.getByRole("heading", { name: IT.Contact.title });
    await entry.click();
    await expect(heading).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(heading).not.toBeInViewport();
    await entry.click();
    await expect(heading).toBeInViewport();
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: SIZE.phone });

  test("under reduced motion the drawer appears in place", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(HOME);
    await page.getByRole("button", { name: IT.Nav.menu }).click();
    await expect(page.getByRole("dialog")).toHaveCSS(
      "transition-property",
      "opacity"
    );
  });

  test("the drawer holds the language and theme buttons", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(HOME);
    await page.getByRole("button", { name: IT.Nav.menu }).click();
    const drawer = page.getByRole("dialog");
    await expect(
      drawer.getByRole("link", { name: IT.Nav.otherLanguage })
    ).toHaveAttribute("href", address(ROUTE.HOME.PATH, "en"));
    await drawer.getByRole("button", { name: IT.Nav.theme.label }).click();
    await expect(page.locator("html")).toHaveClass(DARK_CLASS);
  });

  test("the drawer's Contact entry lands on Home's Contact", async ({
    page,
  }) => {
    await page.goto(LAB);
    await page.getByRole("button", { name: IT.Nav.menu }).click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: IT.Nav.contact })
      .click();
    await expect(page).toHaveURL(HOME_CONTACT);
    await expect(
      page.getByRole("heading", { name: IT.Contact.title })
    ).toBeInViewport();
  });

  test("the drawer holds every link and closes on a choice", async ({
    page,
  }) => {
    await page.goto(HOME);
    await page.getByRole("button", { name: IT.Nav.menu }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toHaveCSS("overscroll-behavior-y", "contain");
    const names = [
      IT.Nav.home,
      IT.Nav.lab,
      IT.Nav.allAmplifiers,
      IT.Nav.allCabinets,
      IT.Nav.contact,
      ...CATALOG.SLUG.map((slug) => CATALOG.MODEL[slug].name),
    ];
    await Promise.all(
      names.map((name) =>
        expect(drawer.getByRole("link", { name })).toBeVisible()
      )
    );
    await drawer.getByRole("link", { name: IT.Nav.lab }).click();
    await expect(page).toHaveURL(LAB);
    await expect(drawer).toBeHidden();
  });
});

for (const width of [E2E.VIEWPORT.TABLET.WIDTH, E2E.VIEWPORT.DESKTOP.WIDTH]) {
  test(`very long labels stay inside the header at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 600, width });
    await page.goto(HOME);
    const labels = page.locator(
      '[data-slot="navigation-menu"] span.line-clamp-2'
    );
    await expect(labels.first()).toBeVisible();
    await labels.evaluateAll((all, text) => {
      for (const label of all) {
        label.textContent = text;
      }
    }, E2E.LONG_TEXT);
    const spill = await page
      .getByRole("banner")
      .evaluate((header) => header.scrollWidth - header.clientWidth);
    expect(spill).toBe(0);
    await expect(labels.first()).toBeVisible();
    const box = await labels.first().boundingBox();
    expect(box?.height).toBeLessThanOrEqual(44);
  });
}

test("the first Tab offers a skip to the content", async ({
  browserName,
  page,
}) => {
  await page.goto(LAB);
  // Safari tabs to links only with Option held, by its own default.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  const skip = page.getByRole("link", { name: IT.Nav.skip });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});
