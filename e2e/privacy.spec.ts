import { expect, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { SITE } from "../src/shared/constants/site";
import { address } from "./utils/locale-path";

test("the privacy page names who handles a Message and how to reach him", async ({
  page,
}) => {
  await page.goto(address(ROUTE.PRIVACY.PATH, "it"));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    IT.Privacy.title
  );
  await expect(page.getByRole("main")).toContainText(
    IT.Privacy.controller
      .replace("{phone}", SITE.CONTACT.PHONE_LABEL)
      .replace("{email}", SITE.CONTACT.EMAIL)
  );
});

test("the privacy page speaks English under /en", async ({ page }) => {
  await page.goto(address(ROUTE.PRIVACY.PATH, "en"));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    EN.Privacy.title
  );
});
