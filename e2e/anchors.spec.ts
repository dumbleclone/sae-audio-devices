import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { ANCHOR } from "../src/shared/constants/anchor";
import { NEXT } from "../src/shared/constants/next";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

const HOME = address(ROUTE.HOME.PATH, "it");
const HOME_EN = address(ROUTE.HOME.PATH, "en");
const AMPLIFIERS_HASH = /#amplifiers$/;
const CONTACT_HASH = /#contact$/;

test("a link with a hash lands on its section", async ({ page }) => {
  await page.goto(`${HOME}#contact`);
  await expect(
    page.getByRole("heading", { name: IT.Contact.title })
  ).toBeInViewport();
});

test("the address follows the section being read", async ({ page }) => {
  await page.goto(HOME);
  await page.locator("#amplifiers").evaluate((heading) => {
    heading.scrollIntoView({ behavior: "instant" });
  });
  await expect(page).toHaveURL(AMPLIFIERS_HASH);
  await page.evaluate(() => window.scrollTo({ behavior: "instant", top: 0 }));
  await expect(page).toHaveURL(HOME);
});

test("the last section, Contact, is the one the address names at the page's end", async ({
  page,
}) => {
  await page.goto(HOME);
  // The page keeps growing a little after it loads (fonts, pictures), and a
  // jump made too early stops short of the end: scroll again until it settles.
  await expect
    .poll(async () => {
      await page.evaluate(() =>
        window.scrollTo({
          behavior: "instant",
          top: document.documentElement.scrollHeight,
        })
      );
      return page.url();
    })
    .toMatch(CONTACT_HASH);
});

// The header's language link: a phone holds it in the drawer.
test.describe("on a desktop", () => {
  test.use({
    viewport: {
      height: E2E.VIEWPORT.DESKTOP.HEIGHT,
      width: E2E.VIEWPORT.DESKTOP.WIDTH,
    },
  });

  test("the language link keeps the section being read", async ({ page }) => {
    await page.goto(HOME);
    await page.locator(`#${ANCHOR.AMPLIFIERS}`).evaluate((heading) => {
      heading.scrollIntoView({ behavior: "instant" });
    });
    const other = page.getByRole("link", { name: IT.Nav.otherLanguage });
    await expect(other).toHaveAttribute(
      "href",
      `${HOME_EN}#${ANCHOR.AMPLIFIERS}`
    );
    await other.click();
    await expect(page).toHaveURL(`${HOME_EN}#${ANCHOR.AMPLIFIERS}`);
  });

  test("the language link keeps the section it was opened on", async ({
    page,
  }) => {
    await page.goto(`${HOME_EN}#${ANCHOR.CABINETS}`);
    await page.getByRole("link", { name: EN.Nav.otherLanguage }).click();
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.CABINETS}`);
    await page.getByRole("link", { name: IT.Nav.otherLanguage }).click();
    await expect(page).toHaveURL(`${HOME_EN}#${ANCHOR.CABINETS}`);
  });

  test("the language link keeps the section before the page has woken", async ({
    page,
  }) => {
    // None of the site's scripts: the page as it is before React takes over.
    await page.route(`**${NEXT.STATIC.URL}**/*.js`, (route) => route.abort());
    await page.goto(`${HOME_EN}#${ANCHOR.CABINETS}`);
    const other = page.getByRole("link", { name: EN.Nav.otherLanguage });
    // A middle press or a held finger opens a tab and fires no click: the press
    // alone has to do it. Sent by hand: the engines differ on the real one.
    await other.dispatchEvent("pointerdown");
    await expect(other).toHaveAttribute(
      "href",
      new RegExp(`#${ANCHOR.CABINETS}$`, "u")
    );
    await other.click();
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.CABINETS}`);
  });

  test("the last section keeps its address a little short of the end", async ({
    page,
  }) => {
    await page.goto(`${HOME}#${ANCHOR.CONTACT}`);
    await page.waitForLoadState("networkidle");
    // Where Safari can leave a page it has just opened on its last section: a
    // few pixels before the end, with the heading low on the screen.
    await page.evaluate(() =>
      window.scrollBy({ behavior: "instant", top: -40 })
    );
    // Past the frame in which the address would follow the scroll.
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.CONTACT}`);
  });
});

// A phone held sideways: a section lands, under the header, below the line that
// marks the one being read.
test.describe("on a short screen", () => {
  test.use({
    viewport: {
      height: E2E.VIEWPORT.SHORT.HEIGHT,
      width: E2E.VIEWPORT.SHORT.WIDTH,
    },
  });

  test("a section opened by its address keeps it", async ({ page }) => {
    await page.goto(`${HOME}#${ANCHOR.CABINETS}`);
    await page.waitForLoadState("networkidle");
    // Past the frame in which the address would follow the scroll.
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.CABINETS}`);
  });
});

// A screen so tall that the Lab cannot come up to the top: opening it lands on
// the page's end, where the last section would otherwise take the address.
test.describe("on a tall screen", () => {
  test.use({
    viewport: {
      height: E2E.VIEWPORT.TALL.HEIGHT,
      width: E2E.VIEWPORT.TALL.WIDTH,
    },
  });

  test("a section opened on the page's end keeps its address until a scroll", async ({
    page,
  }) => {
    await page.goto(`${HOME}#${ANCHOR.LAB}`);
    await page.waitForLoadState("networkidle");
    // The premise: the page is at its end.
    expect(
      await page.evaluate(
        () =>
          window.scrollY > 0 &&
          window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 1
      )
    ).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event("scroll")));
    // Past the frame in which the address would follow the scroll.
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.LAB}`);
    // A wheel by hand, then the scroll it makes: mobile WebKit has no wheel.
    await page.evaluate(() => {
      window.dispatchEvent(new Event("wheel"));
      window.scrollBy({ behavior: "instant", top: -10 });
    });
    await expect(page).toHaveURL(`${HOME}#${ANCHOR.CONTACT}`);
  });
});
