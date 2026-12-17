import { expect, test } from "@playwright/test";
import { METADATA } from "../src/features/metadata/constants/metadata";
import { bodyBackground, tokenValue } from "./utils/token";

const DARK_CLASS = /\bdark\b/;

const { DARK, LIGHT } = METADATA.COLOR_SCHEME;

for (const colorScheme of Object.values(METADATA.COLOR_SCHEME)) {
  test(`${colorScheme} system scheme paints the body with its --background token`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(METADATA.PATH.ROOT);
    const html = page.locator("html");
    await (colorScheme === DARK
      ? expect(html).toHaveClass(DARK_CLASS)
      : expect(html).not.toHaveClass(DARK_CLASS));
    const { body, token } = await bodyBackground(page);
    expect(body).toBe(token);
  });
}

test("the two schemes resolve different backgrounds", async ({ page }) => {
  await page.emulateMedia({ colorScheme: DARK });
  await page.goto(METADATA.PATH.ROOT);
  const dark = (await bodyBackground(page)).token;
  await page.emulateMedia({ colorScheme: LIGHT });
  await page.reload();
  expect((await bodyBackground(page)).token).not.toBe(dark);
});

test("headings wear --font-heading and text --font-sans", async ({ page }) => {
  await page.goto(METADATA.PATH.ROOT);
  expect(
    await page
      .getByRole("heading", { level: 1 })
      .evaluate((h) => getComputedStyle(h).fontFamily)
  ).toBe(await tokenValue(page, "fontFamily", "--font-heading"));
  expect(
    await page
      .locator("p")
      .first()
      .evaluate((p) => getComputedStyle(p).fontFamily)
  ).toBe(await tokenValue(page, "fontFamily", "--font-sans"));
});
