import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import { routing } from "../src/features/i18n/routing";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { METADATA } from "../src/features/metadata/constants/metadata";
import { HTTP } from "../src/shared/constants/http";
import { SITE } from "../src/shared/constants/site";
import { address, localePath, localeSegment } from "./utils/locale-path";
import { expectNotFound } from "./utils/not-found";

const EN_HOME = localePath("en");
/** Contact had a page of its own; it is now a part of Home. */
const OLD_CONTACT = { IT: "/contatti", PATH: "/contact" } as const;

test("/ serves Italian without a prefix", async ({ page }) => {
  await page.goto(METADATA.PATH.ROOT);
  await expect(page).toHaveURL(METADATA.PATH.ROOT);
  await expect(page.locator("html")).toHaveAttribute(
    "lang",
    routing.defaultLocale
  );
  await expect(
    page.getByRole("heading", { level: 1, name: SITE.NAME })
  ).toBeVisible();
});

test("/en serves English", async ({ page }) => {
  await page.goto(EN_HOME);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("/it redirects to the unprefixed URL", async ({ page }) => {
  await page.goto(localeSegment(routing.defaultLocale));
  await expect(page).toHaveURL(METADATA.PATH.ROOT);
});

test("/EN is sent to /en instead of a 404", async ({ page }) => {
  await page.goto(EN_HOME.toUpperCase());
  await expect(page).toHaveURL(EN_HOME);
});

test.describe("an English browser", () => {
  test.use({ locale: "en-US" });

  test("is sent to /en on its first visit to /", async ({ page }) => {
    await page.goto(METADATA.PATH.ROOT);
    await expect(page).toHaveURL(EN_HOME);
  });
});

for (const path of ["/xx/foo", "/foo.png"]) {
  test(`${path} answers the localized 404`, async ({ page }) => {
    await expectNotFound(page, path, IT.Common.NotFound.title);
  });
}

test("an English 404 speaks English, names the tab and links back to Home", async ({
  page,
}) => {
  const response = await page.goto(localePath("en", "/nowhere"));
  expect(response?.status()).toBe(HTTP.STATUS.NOT_FOUND);
  await expect(
    page.getByRole("heading", { name: EN.Common.NotFound.title })
  ).toBeVisible();
  await expect(page).toHaveTitle(new RegExp(EN.Common.NotFound.title));
  await page.getByRole("link", { name: EN.Common.NotFound.back }).click();
  await expect(page).toHaveURL(EN_HOME);
});

test("serves translated addresses", async ({ page }) => {
  const italian = await page.goto(address(ROUTE.LAB.PATH, "it"));
  expect(italian?.status()).toBe(HTTP.STATUS.OK);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    IT.Lab.title
  );
  const english = await page.goto(address(ROUTE.LAB.PATH, "en"));
  expect(english?.status()).toBe(HTTP.STATUS.OK);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    EN.Lab.title
  );
});

test("sends an internal address to its Italian one", async ({ page }) => {
  // The internal path, as a visitor who types it would.
  await page.goto(ROUTE.LAB.PATH);
  await expect(page).toHaveURL(address(ROUTE.LAB.PATH, "it"));
});

for (const [path, title] of [
  [OLD_CONTACT.IT, IT.Common.NotFound.title],
  [localePath("en", OLD_CONTACT.PATH), EN.Common.NotFound.title],
] as const) {
  test(`the old Contact address ${path} answers the localized 404`, async ({
    page,
  }) => {
    await expectNotFound(page, path, title);
  });
}

test("every page carries the security headers and noindex off production", async ({
  request,
}) => {
  const response = await request.get(METADATA.PATH.ROOT);
  expect(response.headers()[HTTP.HEADER.X_FRAME_OPTIONS]).toBe(HTTP.VALUE.DENY);
  expect(response.headers()[HTTP.HEADER.X_ROBOTS_TAG]).toBe(HTTP.VALUE.NOINDEX);
});
