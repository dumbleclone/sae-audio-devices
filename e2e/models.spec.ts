import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { CATALOG } from "../src/features/catalog/constants/catalog";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { METADATA } from "../src/features/metadata/constants/metadata";
import { pageTitle } from "../src/features/metadata/utils/page-title";
import { ANCHOR } from "../src/shared/constants/anchor";
import { SITE } from "../src/shared/constants/site";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";
import { expectNotFound } from "./utils/not-found";

const OVERDRIVE = address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", {
  model: "overdrive-special",
});
const FRONT = IT.Model.view.front.replace(
  "{name}",
  CATALOG.MODEL.ultraphonix.name
);

/** How many lines an element draws. */
const lines = (element: Element) =>
  Math.round(
    element.getBoundingClientRect().height /
      Number.parseFloat(getComputedStyle(element).lineHeight)
  );

const PHONE = {
  height: E2E.VIEWPORT.PHONE.HEIGHT,
  width: E2E.VIEWPORT.PHONE.WIDTH,
};
const ULTRAPHONIX = address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", {
  model: "ultraphonix",
});

/** Slugs a section's `[model]` page does not have. */
const MISSING = [
  address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", { model: "cabinet-1x12" }),
  address(ROUTE.CABINETS.MODEL.PATH, "it", { model: "ultraphonix" }),
  address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", { model: "plexi" }),
];

test("a Model's page shows its name and specs, and no button to ask", async ({
  page,
}) => {
  await page.goto(ULTRAPHONIX);
  const { name } = CATALOG.MODEL.ultraphonix;
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page).toHaveTitle(pageTitle(name, SITE.NAME));
  const specs = page.locator("dl");
  await expect(specs.getByText(IT.Specs.power, { exact: true })).toBeVisible();
  await expect(specs.getByText(IT.Specs.mains, { exact: true })).toHaveCount(0);
  await expect(page.getByText("undefined")).toHaveCount(0);
  await expect(
    page.getByRole("main").locator(`a[href="${SITE.CONTACT.WHATSAPP_URL}"]`)
  ).toHaveCount(0);
});

test("a lone feature is a row among the specs", async ({ page }) => {
  await page.goto(OVERDRIVE);
  await expect(
    page.locator("dl").getByText(IT.Models["overdrive-special"].features.format)
  ).toBeVisible();
});

test("a press on a photo opens it full screen", async ({ page }) => {
  await page.goto(ULTRAPHONIX);
  const opener = page.getByRole("button", { name: FRONT }).first();
  await opener.click();
  const preview = page.getByRole("dialog", { name: IT.Model.preview.title });
  await expect(preview.getByText("1 / ")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(preview.getByText("2 / ")).toBeVisible();
  await preview.getByRole("button", { name: IT.Model.preview.close }).click();
  await expect(preview).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("on a phone the preview has no arrows: a swipe steps through it", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto(ULTRAPHONIX);
  await page.getByRole("button", { name: FRONT }).first().click();
  const preview = page.getByRole("dialog", { name: IT.Model.preview.title });
  await expect(preview.getByText("1 / ")).toBeVisible();
  await expect(
    preview.getByRole("button", { name: IT.Model.preview.next })
  ).toBeHidden();
  await expect(
    preview.getByRole("button", { name: IT.Model.preview.previous })
  ).toBeHidden();
  await expect(
    preview.getByRole("button", { name: IT.Model.preview.close })
  ).toBeVisible();
});

test("the Model's photo never lies over its gallery", async ({ page }) => {
  await page.setViewportSize({
    height: E2E.VIEWPORT.DESKTOP.HEIGHT,
    width: E2E.VIEWPORT.DESKTOP.WIDTH,
  });
  await page.goto(ULTRAPHONIX);
  const heading = page.getByRole("heading", { name: IT.Model.gallery });
  await heading.evaluate((element) => element.scrollIntoView());
  const photo = await page.locator("main img").first().boundingBox();
  const title = await heading.boundingBox();
  expect((photo?.y ?? 0) + (photo?.height ?? 0)).toBeLessThanOrEqual(
    title?.y ?? 0
  );
});

test("long words are cut and never widen the page", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(ULTRAPHONIX);
  const long = "Verstärkeranschlusskombination "
    .repeat(40)
    .replaceAll(" ", "-");
  await Promise.all(
    (
      [
        [page.locator("main h1"), 3],
        [page.locator("main p").first(), 5],
        [page.locator("main dd").first(), 5],
      ] as const
    ).map(async ([target, most]) => {
      await target.evaluate((element, text) => {
        element.textContent = text.repeat(3);
      }, long);
      expect(await target.evaluate(lines)).toBeLessThanOrEqual(most);
    })
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(E2E.VIEWPORT.PHONE.WIDTH);
});

test("a phone turned sideways shows a Model's name at once", async ({
  page,
}) => {
  const { HEIGHT, WIDTH } = E2E.VIEWPORT.PHONE_LANDSCAPE;
  await page.setViewportSize({ height: HEIGHT, width: WIDTH });
  await page.goto(ULTRAPHONIX);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("a Model's photos say what they show", async ({ page }) => {
  await page.goto(ULTRAPHONIX);
  const { name } = CATALOG.MODEL.ultraphonix;
  await expect(
    page.getByRole("img", {
      name: IT.Model.view.front.replace("{name}", name),
    })
  ).toBeVisible();
});

test("a Model's words stay when the pictures do not load", async ({ page }) => {
  await page.route("**/*.avif", (route) => route.abort());
  await page.goto(ULTRAPHONIX);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("dl")).toBeVisible();
  const alts = await page
    .getByRole("main")
    .locator("img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("alt")));
  expect(alts.length).toBeGreaterThan(1);
  expect(alts.every(Boolean)).toBe(true);
});

for (const path of MISSING) {
  test(`${path} is the site's 404`, async ({ page }) => {
    await expectNotFound(page, path, IT.Common.NotFound.title);
  });
}

test("a Home card opens its Model's page", async ({ page }) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  await page
    .getByRole("main")
    .getByRole("article")
    .getByRole("link", { name: CATALOG.MODEL.ultraphonix.name })
    .click();
  await expect(page).toHaveURL(ULTRAPHONIX);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    CATALOG.MODEL.ultraphonix.name
  );
});

test("a press anywhere on a Home card opens its Model", async ({ page }) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const card = page
    .getByRole("main")
    .getByRole("article")
    .filter({ hasText: CATALOG.MODEL.ultraphonix.name });
  // The top of the card: its photo, far from the name's own link.
  await card.scrollIntoViewIfNeeded();
  await card.click({ position: { x: 40, y: 40 } });
  await expect(page).toHaveURL(ULTRAPHONIX);
});

test.describe("on touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: PHONE });

  test("what the plus opens leads to the Model too", async ({ page }) => {
    await page.goto(address(ROUTE.HOME.PATH, "it"));
    const card = page
      .getByRole("main")
      .getByRole("article")
      .filter({ hasText: CATALOG.MODEL.ultraphonix.name });
    await card
      .getByRole("button", {
        name: IT.Home.card.details.replace(
          "{name}",
          CATALOG.MODEL.ultraphonix.name
        ),
      })
      .tap();
    // Forced: the card's link lies over the button, which is the point.
    await card
      .locator('[data-slot="collapsible-content"]')
      .getByText(IT.Home.card.discover)
      .tap({ force: true });
    await expect(page).toHaveURL(ULTRAPHONIX);
  });
});

for (const slug of ["cabinet-1x12", "cabinet-2x12"] as const) {
  test(`${slug} has its page`, async ({ page }) => {
    const { PATH } = ROUTE.CABINETS.MODEL;
    await page.goto(address(PATH, "it", { model: slug }));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      CATALOG.MODEL[slug].name
    );
  });
}

test("the sitemap lists every Model in both languages", async ({ request }) => {
  const sitemap = await (await request.get(METADATA.PATH.SITEMAP)).text();
  for (const slug of CATALOG.SLUG) {
    const { PATH } = CATALOG.SECTION_OF[CATALOG.MODEL[slug].kind].ROUTE.MODEL;
    expect(sitemap).toContain(`${address(PATH, "it", { model: slug })}</loc>`);
    expect(sitemap).toContain(`${address(PATH, "en", { model: slug })}"`);
  }
});

for (const [id, name] of [
  [ANCHOR.AMPLIFIERS, IT.Nav.allAmplifiers],
  [ANCHOR.CABINETS, IT.Nav.allCabinets],
] as const) {
  test(`the menu's way to every Model lands on Home's ${id}`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(address(ROUTE.LAB.PATH, "it"));
    await page.getByRole("button", { name: IT.Nav.menu }).click();
    await page.getByRole("dialog").getByRole("link", { name }).click();
    await expect(page).toHaveURL(`${address(ROUTE.HOME.PATH, "it")}#${id}`);
    await expect(page.locator(`#${id}`)).toBeInViewport();
  });
}

test("the preview names the Model, its controls centred and off the edges", async ({
  page,
}) => {
  const { HEIGHT, WIDTH } = E2E.VIEWPORT.DESKTOP;
  await page.setViewportSize({ height: HEIGHT, width: WIDTH });
  await page.goto(ULTRAPHONIX);
  await page.getByRole("button", { name: FRONT }).first().click();
  const preview = page.getByRole("dialog", { name: IT.Model.preview.title });
  await expect(
    preview.getByText(CATALOG.MODEL.ultraphonix.name, { exact: true })
  ).toBeVisible();
  await expect(preview.getByText(FRONT)).toHaveCount(0);
  const box = async (name: string) => {
    const found = await preview.getByRole("button", { name }).boundingBox();
    return found ?? { height: 0, width: 0, x: 0, y: 0 };
  };
  const [previous, next, close] = await Promise.all([
    box(IT.Model.preview.previous),
    box(IT.Model.preview.next),
    box(IT.Model.preview.close),
  ]);
  expect(previous.x).toBeGreaterThanOrEqual(16);
  expect(WIDTH - next.x - next.width).toBeGreaterThanOrEqual(16);
  expect(previous.y + previous.height / 2).toBeCloseTo(HEIGHT / 2, 0);
  expect(next.y + next.height / 2).toBeCloseTo(HEIGHT / 2, 0);
  expect(close.x + close.width / 2).toBeCloseTo(WIDTH / 2, 0);
  // An arrow is an icon alone: its tooltip names it, over the preview.
  await preview.getByRole("button", { name: IT.Model.preview.next }).hover();
  await expect(
    page.locator('[data-slot="tooltip-content"]', {
      hasText: IT.Model.preview.next,
    })
  ).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .include('[role="dialog"]')
    .analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
});

test("a title's red rule is half its title and stays whole as the page scrolls", async ({
  page,
}) => {
  await page.goto(ULTRAPHONIX);
  const rules = page.locator('[data-slot="title-rule"]');
  // The name, the two cards and the photos.
  await expect(rules).toHaveCount(4);
  const seen = await rules.evaluateAll((all) =>
    all.map((rule) => ({
      animation: getComputedStyle(rule).animationName,
      ratio:
        rule.getBoundingClientRect().width /
        (rule.parentElement?.getBoundingClientRect().width ?? 1),
    }))
  );
  for (const { animation, ratio } of seen) {
    expect(animation).toBe("none");
    expect(ratio).toBeCloseTo(0.5, 1);
  }
  // Home's titles keep their rule still too.
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const home = await page
    .locator('[data-slot="title-rule"]')
    .evaluateAll((all) =>
      all.map((rule) => getComputedStyle(rule).animationName)
    );
  expect(home.length).toBeGreaterThan(0);
  expect(home.every((name) => name === "none")).toBe(true);
});
