import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import { address } from "./utils/locale-path";

test("each Lab card has its icon faint in the corner", async ({ page }) => {
  await page.goto(address(ROUTE.LAB.PATH, "it"));
  const card = page.getByRole("main").getByRole("article").first();
  const mark = card.locator(":scope > span[aria-hidden] svg");
  await expect(mark).toHaveCount(1);
  expect(
    await mark.evaluate((svg) => Number(getComputedStyle(svg).opacity))
  ).toBeLessThan(0.2);
});

test("a long name keeps its icon by the first line", async ({ page }) => {
  await page.goto(address(ROUTE.LAB.PATH, "it"));
  const heading = page
    .getByRole("main")
    .getByRole("article")
    .first()
    .getByRole("heading", { level: 2 });
  await heading.evaluate((h) => {
    const text = h.lastElementChild ?? h;
    text.textContent = "Riparazioni e restauri di amplificatori valvolari";
  });
  const icon = await heading.locator("svg").boundingBox();
  const box = await heading.boundingBox();
  // The card leans, so compare its middle, not its edges: the first of two lines.
  expect((icon?.y ?? 0) + (icon?.height ?? 0) / 2).toBeLessThan(
    (box?.y ?? 0) + (box?.height ?? 0) / 2
  );
});
