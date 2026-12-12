import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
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

test("the language link keeps the section being read", async ({ page }) => {
  // The header's button: a phone holds it in the drawer.
  await page.setViewportSize({
    height: E2E.VIEWPORT.DESKTOP.HEIGHT,
    width: E2E.VIEWPORT.DESKTOP.WIDTH,
  });
  await page.goto(HOME);
  await page.locator("#amplifiers").evaluate((heading) => {
    heading.scrollIntoView({ behavior: "instant" });
  });
  const other = page.getByRole("link", { name: IT.Nav.otherLanguage });
  await expect(other).toHaveAttribute("href", `${HOME_EN}#amplifiers`);
  await other.click();
  await expect(page).toHaveURL(`${HOME_EN}#amplifiers`);
});
