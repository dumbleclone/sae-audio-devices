import { expect, test } from "@playwright/test";
import { CATALOG } from "../src/features/catalog/constants/catalog";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { SITE } from "../src/shared/constants/site";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

const LAB = address(ROUTE.LAB.PATH, "it");

test("every service has a card with all its photos", async ({ page }) => {
  await page.goto(LAB);
  const cards = page.getByRole("main").getByRole("article");
  await expect(cards).toHaveCount(CATALOG.SERVICES.length);
  await Promise.all(
    CATALOG.SERVICES.map(async (service) => {
      const card = page.locator(`#service-${service}`);
      await expect(card.getByRole("heading", { level: 2 })).toHaveText(
        IT.Lab.titles[service]
      );
      await expect(card).toContainText(IT.Lab.services[service]);
      await expect(card.getByRole("img")).toHaveCount(
        CATALOG.SERVICE_PHOTOS[service].length
      );
    })
  );
  await expect(
    page.getByRole("main").locator(`a[href="${SITE.CONTACT.WHATSAPP_URL}"]`)
  ).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);
});

test("the cards are one height and lean different ways", async ({ page }) => {
  await page.goto(LAB);
  const cards = await page
    .getByRole("main")
    .getByRole("article")
    .evaluateAll((articles) =>
      articles.map((article) => ({
        height: (article as HTMLElement).offsetHeight,
        lean: getComputedStyle(article).rotate,
      }))
    );
  expect(new Set(cards.map(({ height }) => height)).size).toBe(1);
  expect(cards[0]?.lean).not.toBe(cards[1]?.lean);
});

test("long words are cut, never the layout", async ({ page }) => {
  const { HEIGHT, WIDTH } = E2E.VIEWPORT.NARROW;
  await page.setViewportSize({ height: HEIGHT, width: WIDTH });
  await page.goto(LAB);
  const lines = await page
    .getByRole("main")
    .getByRole("article")
    .locator("p")
    .evaluateAll((paragraphs) =>
      paragraphs.map((paragraph) =>
        Math.round(
          paragraph.clientHeight /
            Number.parseFloat(getComputedStyle(paragraph).lineHeight)
        )
      )
    );
  expect(Math.max(...lines)).toBeLessThanOrEqual(8);
  // The text is let run to eight lines before it is cut.
  await expect(
    page.getByRole("main").getByRole("article").locator("p").first()
  ).toHaveCSS("-webkit-line-clamp", "8");
});

for (const size of [
  E2E.VIEWPORT.DESKTOP,
  E2E.VIEWPORT.PHONE,
  // Widest stacked card: the biggest photos, so the biggest spill.
  { HEIGHT: 900, WIDTH: 639 },
]) {
  test(`at ${size.WIDTH}px no photo covers another card's words`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: size.HEIGHT, width: size.WIDTH });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(LAB);
    const covered = await page.evaluate(() => {
      const articles = [...document.querySelectorAll("main article")];
      const meets = (a: DOMRect, b: DOMRect) =>
        a.left < b.right &&
        b.left < a.right &&
        a.top < b.bottom &&
        b.top < a.bottom;
      return articles.flatMap((card) =>
        [...card.querySelectorAll("h2, p")].flatMap((words) => {
          const range = document.createRange();
          range.selectNodeContents(words);
          const hit = [...range.getClientRects()].some((line) =>
            articles.some((other) =>
              [...other.querySelectorAll("img")].some((image) =>
                meets(line, image.getBoundingClientRect())
              )
            )
          );
          return hit ? [words.textContent] : [];
        })
      );
    });
    expect(covered).toEqual([]);
  });
}

test("a service's address stays while reading on", async ({ page }) => {
  await page.goto(`${LAB}#service-bias`);
  await expect(page.locator("#service-bias")).toBeInViewport();
  await page.evaluate(() => window.scrollBy(0, 200));
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => done(null)))
  );
  await expect(page).toHaveURL(`${LAB}#service-bias`);
});

test("Home shows two services to look at, and one button to the Lab", async ({
  page,
}) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const lab = page.getByRole("region", { name: IT.Lab.title });
  const cards = lab.getByRole("article");
  await expect(cards).toHaveCount(2);
  // The cards lead nowhere: the button under them is the way in.
  await expect(cards.getByRole("link")).toHaveCount(0);
  await expect(
    lab.getByRole("link", { name: IT.Home.labLink })
  ).toHaveAttribute("href", LAB);
});

test("Home's service cards answer the pointer", async ({ page, isMobile }) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const card = page
    .getByRole("region", { name: IT.Lab.title })
    .getByRole("article")
    .first();
  await card.scrollIntoViewIfNeeded();
  const shadow = () =>
    card.evaluate((element) => getComputedStyle(element).boxShadow);
  const resting = await shadow();
  await card.hover();
  // A touch screen has no pointer to answer.
  if (!isMobile) {
    await expect.poll(shadow).not.toBe(resting);
  }
});
