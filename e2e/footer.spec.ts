import { expect, type Page, test } from "@playwright/test";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { E2E } from "./constants/e2e";

const { DESKTOP, NARROW, PHONE, TABLET } = E2E.VIEWPORT;

// Two lines of the footer's text, with room for rounding.
const TWO_LINES = 60;

const open = async (
  page: Page,
  { HEIGHT, WIDTH }: { HEIGHT: number; WIDTH: number }
) => {
  await page.setViewportSize({ height: HEIGHT, width: WIDTH });
  await page.goto("/");
  const link = page
    .getByRole("contentinfo")
    .getByRole("link", { name: IT.Footer.instagram });
  // The label stays the link's name at every width; hidden means 1px wide.
  const label = link.getByText(IT.Footer.instagram);
  return { icon: link.locator("svg"), label, link };
};

const widthOf = async (target: ReturnType<Page["locator"]>) =>
  (await target.boundingBox())?.width ?? 0;

test("a desktop's contact links show icon and label", async ({ page }) => {
  const { icon, label } = await open(page, DESKTOP);
  await expect(icon).toBeVisible();
  expect(await widthOf(label)).toBeGreaterThan(1);
});

test("a tablet's contact links show the label alone", async ({ page }) => {
  const { icon, label } = await open(page, TABLET);
  await expect(icon).toBeHidden();
  expect(await widthOf(label)).toBeGreaterThan(1);
});

test("a phone's contact links show the icon alone", async ({ page }) => {
  const { icon, label } = await open(page, PHONE);
  await expect(icon).toBeVisible();
  expect(await widthOf(label)).toBeLessThanOrEqual(1);
});

test("an icon-only link names itself in a tooltip", async ({ page }) => {
  const { link } = await open(page, PHONE);
  // Focus, not hover: a touch screen has none.
  await link.focus();
  await expect(page.locator('[data-slot="tooltip-content"]')).toHaveText(
    IT.Footer.instagram
  );
});

test("the footer's button goes back to the top", async ({ page }) => {
  await page.goto("/");
  const top = page
    .getByRole("contentinfo")
    .getByRole("link", { name: IT.Footer.top });
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

for (const { HEIGHT, WIDTH } of [NARROW, PHONE, TABLET, DESKTOP]) {
  test(`very long texts stay inside the footer at ${WIDTH}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: HEIGHT, width: WIDTH });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    const texts = footer.locator("span.line-clamp-2");
    // Four contact links, whose it is, and the way up.
    await expect(texts).toHaveCount(6);
    const heights = await texts.evaluateAll((all, text) => {
      for (const each of all) {
        each.textContent = text;
      }
      return all.map((each) => each.getBoundingClientRect().height);
    }, E2E.LONG_TEXT);
    expect(Math.max(...heights)).toBeLessThanOrEqual(TWO_LINES);
    const spill = await footer.evaluate(
      (element) => element.scrollWidth - element.clientWidth
    );
    expect(spill).toBe(0);
    // The way up stays beside whose it is, never under it.
    const owner = await footer.locator("p").boundingBox();
    const up = await footer.locator('a[href="#top"]').boundingBox();
    expect(up?.x).toBeGreaterThanOrEqual((owner?.x ?? 0) + (owner?.width ?? 0));
  });
}
