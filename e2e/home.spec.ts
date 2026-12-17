import { expect, type Locator, test } from "@playwright/test";
import { ROUTE } from "@/features/i18n/constants/route";
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { METADATA } from "@/features/metadata/constants/metadata";
import { SITE } from "@/shared/constants/site";
import { E2E } from "./constants/e2e";

test("home shows the logo and the contact links", async ({ page }) => {
  await page.goto(METADATA.PATH.ROOT);
  await expect(
    page.getByRole("banner").getByRole("img", { name: SITE.NAME })
  ).toBeVisible();
  const footer = page.getByRole("contentinfo");
  await expect(
    footer.getByRole("link", { name: IT.Footer.email })
  ).toHaveAttribute("href", `mailto:${SITE.CONTACT.EMAIL}`);
  await expect(
    footer.getByRole("link", { name: IT.Footer.whatsapp })
  ).toHaveAttribute("href", SITE.CONTACT.WHATSAPP_URL);
  await expect(
    footer.getByRole("link", { name: IT.Footer.instagram })
  ).toHaveAttribute("href", SITE.SOCIAL.INSTAGRAM);
  await expect(
    footer.getByRole("link", { name: IT.Footer.facebook })
  ).toHaveAttribute("href", SITE.SOCIAL.FACEBOOK);
});

// One step over allonfire's form width (64rem, in a desktop's 18px): past it,
// the page and the header's contents centre.
const WIDE = {
  height: E2E.VIEWPORT.WIDE.HEIGHT,
  width: E2E.VIEWPORT.WIDE.WIDTH,
};
const PAGE_WIDTH = 1152;
const INSET = (WIDE.width - PAGE_WIDTH) / 2;

for (const path of [METADATA.PATH.ROOT, ROUTE.LAB.IT]) {
  test(`${path} keeps the page and the header to one width`, async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(path);
    const across = async (locator: Locator) => {
      const box = await locator.boundingBox();
      return { left: box?.x ?? 0, right: (box?.x ?? 0) + (box?.width ?? 0) };
    };
    const parts = await Promise.all(
      [
        page.getByRole("heading", { level: 1 }),
        page.getByRole("banner").getByRole("img", { name: SITE.NAME }),
        page.getByRole("banner").getByRole("button").last(),
      ].map(across)
    );
    expect(
      parts.filter(
        ({ left, right }) => left < INSET || right > WIDE.width - INSET
      )
    ).toEqual([]);
  });
}

for (const { name, size, text } of [
  { name: "a desktop", size: WIDE, text: "18px" },
  { name: "a phone", size: { height: 844, width: 390 }, text: "16px" },
]) {
  test(`text starts from ${text} on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(METADATA.PATH.ROOT);
    await expect(page.locator("html")).toHaveCSS("font-size", text);
  });
}

/** What Italian puts before an amplifier's name. */
const ITALIAN_MODELS = ROUTE.AMPLIFIERS.MODEL.IT.replace("[model]", "");
const ITALIAN_MODEL = new RegExp(ITALIAN_MODELS);
const ENGLISH_MODEL = /\/en\/amplifiers\//;

test("a card's photo morphs into its page; a change of language does not", async ({
  page,
}) => {
  // A morph on a change of language is nothing to see, and the switch's tooltip
  // closing cuts it short with a warning from React.
  await page.addInitScript(() => {
    const start = document.startViewTransition?.bind(document);
    if (start) {
      document.startViewTransition = (update) => {
        const counted = window as Window & { morphs?: number };
        counted.morphs = (counted.morphs ?? 0) + 1;
        return start(update);
      };
    }
  });
  const morphs = () =>
    page.evaluate(() => (window as Window & { morphs?: number }).morphs ?? 0);
  const english = page.getByRole("banner").locator('a[href^="/en"][hreflang]');
  // The language link is in the header itself on a wide screen only.
  await page.setViewportSize(WIDE);
  await page.goto(METADATA.PATH.ROOT);
  // Hydrated: before that a card is a plain link, and nothing morphs.
  await page.waitForLoadState("networkidle");
  await page.locator(`main a[href^="${ITALIAN_MODELS}"]`).first().click();
  await expect(page).toHaveURL(ITALIAN_MODEL);
  await expect.poll(morphs).toBe(1);
  await english.click();
  await expect(page).toHaveURL(ENGLISH_MODEL);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // None counted: the other language is a page loaded anew, with nothing to morph.
  expect(await morphs()).toBe(0);
});
