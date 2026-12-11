import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { address } from "./utils/locale-path";

test("Home's way to the Lab sits in the middle", async ({ page }) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const link = page
    .getByRole("main")
    .getByRole("link", { name: IT.Home.labLink });
  await link.scrollIntoViewIfNeeded();
  const box = await link.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect((box?.x ?? 0) + (box?.width ?? 0) / 2).toBeCloseTo(width / 2, 0);
});
