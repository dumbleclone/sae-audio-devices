import { expect, test } from "@playwright/test";
import { routing } from "../src/features/i18n/routing";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { METADATA } from "../src/features/metadata/constants/metadata";
import { launchScreenLinks } from "../src/features/metadata/utils/launch-screens";
import { logoFile } from "../src/features/metadata/utils/logo-route";
import { pageTitle } from "../src/features/metadata/utils/page-title";
import { HTTP } from "../src/shared/constants/http";
import { SITE } from "../src/shared/constants/site";
import { UNIT } from "../src/shared/constants/units";
import { localePath, localeSegment } from "./utils/locale-path";
import { bodyBackground } from "./utils/token";

// allonfire's head suite (packages/ui/.../e2e/head-suite.ts), with SAE's
// values. The preview build is unindexed, as every build but production;
// the indexed robots and sitemap are pinned by indexed.test.ts.

const COLOR_SCHEMES = Object.values(METADATA.COLOR_SCHEME).length;
/** iOS must not turn a number into a phone link. */
const NO_TELEPHONE = /telephone=no/;
const THEME_COLOR_TAG = `meta[name="${METADATA.THEME_COLOR.NAME}"]`;
/** The viewport drawn edge to edge, so the safe-area insets are real. */
const EDGE_TO_EDGE = /viewport-fit=cover/;

const MANIFEST_ICONS = Object.values(METADATA.ICON.MANIFEST);
const ICONS = [
  { path: METADATA.PATH.ICON, type: HTTP.CONTENT_TYPE.SVG },
  { path: METADATA.PATH.APPLE_ICON, type: HTTP.CONTENT_TYPE.PNG },
  ...MANIFEST_ICONS.map(({ file }) => ({
    path: `${METADATA.PATH.MANIFEST_ICON}/${file}`,
    type: HTTP.CONTENT_TYPE.PNG,
  })),
  {
    path: `${METADATA.PATH.LOGO}/${logoFile(METADATA.LOGO.LAYOUT.HORIZONTAL, METADATA.LOGO.SCHEME.AUTO)}`,
    type: HTTP.CONTENT_TYPE.SVG,
  },
];

// WhatsApp reads up to 600 KB; half of that keeps every preview bot happy.
const SHARE_IMAGE_MAX_BYTES = 300 * UNIT.BYTES_PER_KB;
const SHARE_IMAGES = routing.locales.flatMap((locale) =>
  [METADATA.PATH.OPENGRAPH_IMAGE, METADATA.PATH.TWITTER_IMAGE].map(
    (path) => `${localeSegment(locale)}${path}`
  )
);
const TWITTER_IMAGE_URL = new RegExp(METADATA.PATH.TWITTER_IMAGE);
const LAUNCH_LINKS = launchScreenLinks();

const pathOf = (url: string | null) => new URL(url ?? "").pathname;

test("gives Home a complete head", async ({ page }) => {
  const response = await page.goto(METADATA.PATH.ROOT);
  const meta = (selector: string) => page.locator(selector).first();
  await expect(page).toHaveTitle(SITE.NAME);
  expect(response?.headers()[HTTP.HEADER.X_ROBOTS_TAG]).toBe(
    HTTP.VALUE.NOINDEX
  );
  await expect(meta('meta[name="robots"]')).toHaveAttribute(
    "content",
    METADATA.ROBOTS.NOINDEX
  );
  await expect(meta('meta[name="description"]')).toHaveAttribute(
    "content",
    IT.Metadata.description
  );
  expect(
    pathOf(await meta('meta[property="og:url"]').getAttribute("content"))
  ).toBe(METADATA.PATH.ROOT);
  expect(pathOf(await meta('link[rel="canonical"]').getAttribute("href"))).toBe(
    METADATA.PATH.ROOT
  );
  await expect(meta('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  await expect(meta('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    SITE.NAME
  );
  await expect(meta('meta[property="og:locale"]')).toHaveAttribute(
    "content",
    METADATA.OG_LOCALE.it
  );
  await expect(meta('meta[property="og:locale:alternate"]')).toHaveAttribute(
    "content",
    METADATA.OG_LOCALE.en
  );
  await expect(meta('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image"
  );
  // Next's tag per device theme, and the one for the theme on screen, first
  // so the browser takes it.
  await expect(page.locator(`${THEME_COLOR_TAG}[media]`)).toHaveCount(
    COLOR_SCHEMES
  );
  await expect(page.locator(THEME_COLOR_TAG)).toHaveCount(COLOR_SCHEMES + 1);
  await expect(meta(THEME_COLOR_TAG)).not.toHaveAttribute("media");
  await expect(meta('meta[name="color-scheme"]')).toHaveAttribute(
    "content",
    METADATA.PAGE_COLOR_SCHEME
  );
  await expect(meta('meta[name="viewport"]')).toHaveAttribute(
    "content",
    EDGE_TO_EDGE
  );
  await expect(
    meta('meta[name="apple-mobile-web-app-capable"]')
  ).toHaveAttribute("content", "yes");
  await expect(
    meta('meta[name="apple-mobile-web-app-status-bar-style"]')
  ).toHaveAttribute("content", "default");
  await expect(meta('meta[name="format-detection"]')).toHaveAttribute(
    "content",
    NO_TELEPHONE
  );
  await expect(
    page.locator('link[rel="apple-touch-startup-image"]')
  ).toHaveCount(LAUNCH_LINKS.length);
  await expect(page.locator("html")).toHaveAttribute("translate", "no");
});

test("localizes the head in English", async ({ page }) => {
  await page.goto(localePath("en"));
  await expect(
    page.locator('meta[property="og:locale"]').first()
  ).toHaveAttribute("content", METADATA.OG_LOCALE.en);
  await expect(
    page.locator('meta[name="description"]').first()
  ).toHaveAttribute("content", EN.Metadata.description);
  expect(
    pathOf(
      await page
        .locator('meta[property="og:url"]')
        .first()
        .getAttribute("content")
    )
  ).toBe(localePath("en"));
});

test("serves a robots.txt that allows crawling", async ({ request }) => {
  const body = await (await request.get(METADATA.PATH.ROBOTS)).text();
  expect(body).toContain("Allow: /");
  expect(body).not.toContain("Disallow");
  expect(body).not.toContain("Sitemap");
});

// Paths the proxy skips (a dot, the API prefix): no language owns them.
for (const unowned of [
  "/no-such-file.png",
  "/zz/deep/no-such-file.png",
  "/api/no-such-route",
  // A language's code in capitals: routes match case-sensitively.
  "/IT/no-such-file.png",
]) {
  test(`styles the 404 for ${unowned}, which no language owns`, async ({
    page,
  }) => {
    const response = await page.goto(unowned);
    expect(response?.status()).toBe(HTTP.STATUS.NOT_FOUND);
    await expect(
      page.getByRole("heading", { name: IT.Common.NotFound.title })
    ).toBeVisible();
    await expect(page).toHaveTitle(
      pageTitle(IT.Common.NotFound.title, SITE.NAME)
    );
    const { body, token } = await bodyBackground(page);
    expect(body).toBe(token);
  });
}

test("answers Not Found, titled, for an unknown page in a language", async ({
  page,
}) => {
  const response = await page.goto(localePath("en", "/no-such-page"));
  expect(response?.status()).toBe(HTTP.STATUS.NOT_FOUND);
  await expect(page).toHaveTitle(
    pageTitle(EN.Common.NotFound.title, SITE.NAME)
  );
});

for (const { path, type } of ICONS) {
  test(`serves the icon ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(HTTP.STATUS.OK);
    expect(response.headers()[HTTP.HEADER.CONTENT_TYPE]).toContain(type);
  });
}

test("serves a favicon for whatever asks for it by name", async ({
  request,
}) => {
  const response = await request.get(METADATA.PATH.FAVICON);
  expect(response.status()).toBe(HTTP.STATUS.OK);
});

test("serves the manifest and links it with the icons", async ({
  page,
  request,
}) => {
  const manifest = await (await request.get(METADATA.PATH.MANIFEST)).json();
  expect(manifest).toMatchObject({
    display: "standalone",
    id: METADATA.PATH.ROOT,
    name: SITE.SPLASH_NAME,
    scope: METADATA.PATH.ROOT,
    short_name: SITE.NAME,
    start_url: METADATA.PATH.ROOT,
  });
  expect(manifest.icons).toHaveLength(MANIFEST_ICONS.length);

  await page.goto(METADATA.PATH.ROOT);
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  await expect(
    page.locator(`link[rel="icon"][type="${HTTP.CONTENT_TYPE.SVG}"]`)
  ).toHaveCount(1);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
});

for (const path of SHARE_IMAGES) {
  test(`serves the link-preview image ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(HTTP.STATUS.OK);
    expect(response.headers()[HTTP.HEADER.CONTENT_TYPE]).toBe(
      HTTP.CONTENT_TYPE.PNG
    );
    expect((await response.body()).byteLength).toBeLessThan(
      SHARE_IMAGE_MAX_BYTES
    );
  });
}

test("links the preview images from the head, with their alt", async ({
  page,
  request,
}) => {
  await page.goto(METADATA.PATH.ROOT);
  const og = page.locator('meta[property="og:image"]').first();
  await expect(og).toHaveAttribute(
    "content",
    new RegExp(METADATA.PATH.OPENGRAPH_IMAGE)
  );
  await expect(
    page.locator('meta[property="og:image:alt"]').first()
  ).toHaveAttribute("content", SITE.SHARE_IMAGE_ALT);
  await expect(
    page.locator('meta[name="twitter:image"]').first()
  ).toHaveAttribute("content", TWITTER_IMAGE_URL);
  // The preview build's metadataBase is SITE_URL's host: fetch the path here.
  const image = await request.get(pathOf(await og.getAttribute("content")));
  expect(image.status()).toBe(HTTP.STATUS.OK);
});

// The first and the last: an iPhone in portrait and an iPad in landscape.
for (const link of [LAUNCH_LINKS[0], LAUNCH_LINKS.at(-1)]) {
  test(`serves the launch screen ${link?.url}`, async ({ request }) => {
    const response = await request.get(link?.url ?? "");
    expect(response.status()).toBe(HTTP.STATUS.OK);
    expect(response.headers()[HTTP.HEADER.CONTENT_TYPE]).toBe(
      HTTP.CONTENT_TYPE.PNG
    );
  });
}

test("answers Not Found for a launch screen it does not list", async ({
  request,
}) => {
  const response = await request.get(
    `${METADATA.PATH.LAUNCH_SCREEN}/unlisted.png`
  );
  expect(response.status()).toBe(HTTP.STATUS.NOT_FOUND);
});
