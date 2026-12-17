import { expect, type Page, test } from "@playwright/test";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { METADATA } from "../src/features/metadata/constants/metadata";
import { PWA } from "../src/features/pwa/constants/pwa";
import { HTTP } from "../src/shared/constants/http";
import { E2E } from "./constants/e2e";
import { localePath } from "./utils/locale-path";

// allonfire's PWA suite (packages/ui/.../e2e/pwa-suite.ts), with SAE's
// pages: Italian at `/`, English at `/en`.

const EN_HOME = localePath("en");
/** Playwright's WebKit fails a reload while offline with a worker active. */
const WORKER_OFFLINE = { tag: E2E.TAG.CHROMIUM_ONLY };

/** Loads a page and waits until the worker controls it, its precache filled. */
const withWorker = async (page: Page, path: string) => {
  await page.goto(path);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => navigator.serviceWorker.controller !== null)
    )
    .toBe(true);
};

test("serves the service worker uncached", async ({ request }) => {
  const response = await request.get(PWA.PATH.SERVICE_WORKER);
  expect(response.status()).toBe(HTTP.STATUS.OK);
  expect(response.headers()[HTTP.HEADER.CACHE_CONTROL]).toBe(
    HTTP.VALUE.NO_CACHE
  );
});

test(
  "shows the Offline page in the URL's language when a load fails",
  WORKER_OFFLINE,
  async ({ context, page }) => {
    await withWorker(page, EN_HOME);
    await context.setOffline(true);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: EN.Common.Offline.title })
    ).toBeVisible();
    await page.goto(METADATA.PATH.ROOT);
    await expect(
      page.getByRole("heading", { name: IT.Common.Offline.title })
    ).toBeVisible();
    await context.setOffline(false);
  }
);

test(
  "retries the address that failed once the network is back",
  WORKER_OFFLINE,
  async ({ context, page }) => {
    await withWorker(page, EN_HOME);
    await context.setOffline(true);
    await page.reload();
    await context.setOffline(false);
    await page.getByRole("button", { name: EN.Common.Offline.retry }).click();
    await expect(page).toHaveURL(new RegExp(`${EN_HOME}$`));
    await expect(
      page.getByRole("heading", { name: EN.Common.Offline.title })
    ).toHaveCount(0);
  }
);

test("reports a lost connection mid-session without leaving the page", async ({
  context,
  page,
}) => {
  // Next goes offline when one of its own requests fails; the network going
  // away tells it nothing. The 404's link back is a client navigation, once
  // hydrated: sent offline, it fails.
  await page.goto(localePath("en", "/nowhere"));
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.getByRole("link", { name: EN.Common.NotFound.back }).click();
  await expect(page.getByText(EN.Common.Offline.banner.title)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(EN.Common.Offline.banner.title)).toHaveCount(0);
});
