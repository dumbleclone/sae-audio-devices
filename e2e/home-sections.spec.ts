import { expect, test } from "@playwright/test";
import { CATALOG } from "../src/features/catalog/constants/catalog";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { SITE } from "../src/shared/constants/site";
import { address } from "./utils/locale-path";

const HOME = address(ROUTE.HOME.PATH, "it");

test("after the hero: the Models, the Lab, then how to reach Sergio", async ({
  page,
}) => {
  await page.goto(HOME);
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    IT.Home.hero.valves.title,
    IT.Home.hero.wiring.title,
    IT.Home.hero.stage.title,
    IT.Nav.amplifiers,
    IT.Nav.cabinets,
    IT.Lab.title,
    IT.Contact.title,
  ]);
  await expect(
    main
      .getByRole("region", { name: IT.Lab.title })
      .getByRole("link", { name: IT.Home.labLink })
  ).toHaveAttribute("href", address(ROUTE.LAB.PATH, "it"));
  await expect(
    main.getByRole("region", { name: IT.Nav.amplifiers }).getByRole("article")
  ).toHaveCount(6);
  await expect(
    main.getByRole("region", { name: IT.Nav.cabinets }).getByRole("article")
  ).toHaveCount(2);

  const contact = main.getByRole("region", { name: IT.Contact.title });
  await expect(
    contact.getByRole("link", { name: SITE.CONTACT.PHONE_LABEL })
  ).toHaveAttribute("href", SITE.CONTACT.PHONE_URL);
  await expect(
    contact.getByRole("link", { name: SITE.CONTACT.EMAIL })
  ).toHaveAttribute("href", `mailto:${SITE.CONTACT.EMAIL}`);
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("a card links to its Model", async ({ page }) => {
  await page.goto(HOME);
  await expect(
    page
      .getByRole("main")
      .getByRole("article")
      .getByRole("link", { name: CATALOG.MODEL.ultraphonix.name })
  ).toHaveAttribute(
    "href",
    address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", { model: "ultraphonix" })
  );
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("every card shows without being scrolled to", async ({ page }) => {
    await page.goto(HOME);
    const cards = page.getByRole("main").getByRole("listitem");
    const opacities = await cards
      .filter({ has: page.getByRole("article") })
      .evaluateAll((items) =>
        items.map((item) => getComputedStyle(item).opacity)
      );
    expect(opacities).toEqual(new Array(10).fill("1"));
  });
});
