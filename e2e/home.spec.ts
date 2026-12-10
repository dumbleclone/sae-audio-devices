import { expect, test } from "@playwright/test";
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { METADATA } from "@/features/metadata/constants/metadata";
import { SITE } from "@/shared/constants/site";

test("home shows the logo and the contact links", async ({ page }) => {
  await page.goto(METADATA.PATH.ROOT);
  await expect(page.getByRole("img", { name: SITE.NAME })).toBeVisible();
  const footer = page.getByRole("contentinfo");
  await expect(
    footer.getByRole("link", { name: IT.Footer.email })
  ).toHaveAttribute("href", `mailto:${SITE.CONTACT.EMAIL}`);
  await expect(
    footer.getByRole("link", { name: IT.Footer.whatsapp })
  ).toHaveAttribute("href", `https://wa.me/${SITE.CONTACT.WHATSAPP_NUMBER}`);
  await expect(
    footer.getByRole("link", { name: IT.Footer.instagram })
  ).toHaveAttribute("href", SITE.SOCIAL.INSTAGRAM);
  await expect(
    footer.getByRole("link", { name: IT.Footer.facebook })
  ).toHaveAttribute("href", SITE.SOCIAL.FACEBOOK);
});
