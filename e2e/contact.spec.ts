import { expect, type Page, test } from "@playwright/test";
import { ROUTE } from "../src/features/i18n/constants/route";
import type { Locale } from "../src/features/i18n/routing";
import EN from "../src/features/i18n/translations/en.json" with {
  type: "json",
};
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { MESSAGE } from "../src/features/message/constants/message";
import {
  FIELD_ORDER,
  VALID_MESSAGE as VALID,
} from "../src/features/message/utils/tests/message-fixture";
import { ANCHOR } from "../src/shared/constants/anchor";
import { HTTP } from "../src/shared/constants/http";
import { SITE } from "../src/shared/constants/site";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

/** Home's Contact in `locale`, scrolled to. */
const openContact = async (page: Page, locale: Locale) => {
  await page.goto(`${address(ROUTE.HOME.PATH, locale)}#${ANCHOR.CONTACT}`);
  return page.getByRole("region", {
    name: (locale === "it" ? IT : EN).Contact.title,
  });
};

/** Fills every field in `form`'s labels' language, one after another: two
 *  fills at once fight over the focus. */
const fill = (page: Page, form: typeof IT.Contact.form) =>
  FIELD_ORDER.reduce(
    (previous, name) =>
      previous.then(() =>
        page.getByLabel(form[name], { exact: true }).fill(VALID[name])
      ),
    Promise.resolve()
  );

/** Waits for the bot check (Cloudflare's test key always passes) to pass. */
const botCheckPassed = (page: Page) =>
  expect(
    page.locator(`input[name="${MESSAGE.FIELD.BOT_CHECK}"]`)
  ).not.toHaveValue("");

/** Where the mail link and the name and message fields sit in Italian Home's Contact. */
const boxes = async (page: Page) => {
  const contact = await openContact(page, "it");
  return {
    mail: await contact
      .getByRole("link", { name: SITE.CONTACT.EMAIL })
      .boundingBox(),
    message: await contact
      .getByLabel(IT.Contact.form.message, { exact: true })
      .boundingBox(),
    name: await contact
      .getByLabel(IT.Contact.form.name, { exact: true })
      .boundingBox(),
  };
};

test("Contact opens with Sergio's line", async ({ page }) => {
  const contact = await openContact(page, "it");
  await expect(contact).toContainText(IT.Contact.intro);
});

test.describe("on a desktop", () => {
  test.use({
    viewport: {
      height: E2E.VIEWPORT.DESKTOP.HEIGHT,
      width: E2E.VIEWPORT.DESKTOP.WIDTH,
    },
  });

  test("the mail sits over the form, who writes left of what", async ({
    page,
  }) => {
    const { mail, message, name } = await boxes(page);
    expect(name?.y ?? 0).toBeGreaterThan((mail?.y ?? 0) + (mail?.height ?? 0));
    expect((name?.x ?? 0) + (name?.width ?? 0)).toBeLessThanOrEqual(
      message?.x ?? 0
    );
  });
});

test.describe("on a phone", () => {
  test.use({
    viewport: {
      height: E2E.VIEWPORT.PHONE.HEIGHT,
      width: E2E.VIEWPORT.PHONE.WIDTH,
    },
  });

  test("the form is one column, the message under the name", async ({
    page,
  }) => {
    const { message, name } = await boxes(page);
    expect(message?.y ?? 0).toBeGreaterThan(
      (name?.y ?? 0) + (name?.height ?? 0)
    );
  });
});

// The preview simulates the `EMAIL` binding, so each failure is made here.
test.describe("a send that fails", () => {
  // WebKit hands a request to the service worker before `page.route` sees it.
  test.use({ serviceWorkers: "block" });

  test("a Message the network drops is posted once and says it failed", async ({
    page,
  }) => {
    let posts = 0;
    await page.route(`**${MESSAGE.SEND.PATH}`, (route) => {
      posts += 1;
      return route.abort();
    });
    await openContact(page, "it");
    await fill(page, IT.Contact.form);
    await botCheckPassed(page);
    await page.getByRole("button", { name: IT.Contact.form.send }).click();
    await expect(
      page
        .locator("[data-sonner-toast]")
        .filter({ hasText: IT.Contact.form.failed })
    ).toBeVisible();
    expect(posts).toBe(1);
  });
  for (const [locale, words] of [
    ["it", IT],
    ["en", EN],
  ] as const) {
    test(`a Message sent in ${locale} that gets no answer says it failed`, async ({
      page,
    }) => {
      await page.route(`**${MESSAGE.SEND.PATH}`, (route) =>
        route.fulfill({ status: HTTP.STATUS.SERVER_ERROR })
      );
      await openContact(page, locale);
      await fill(page, words.Contact.form);
      await botCheckPassed(page);
      await page.getByRole("button", { name: words.Contact.form.send }).click();
      await expect(
        page
          .locator("[data-sonner-toast]")
          .filter({ hasText: words.Contact.form.failed })
      ).toBeVisible();
    });
  }
});

// A filled trap is answered as sent before anything is checked or mailed, so
// these reach the route and send nothing.
test("the site takes a post from its own page and refuses another site's", async ({
  request,
}) => {
  const post = (site: string) =>
    request.post(MESSAGE.SEND.PATH, {
      headers: { [HTTP.HEADER.SEC_FETCH_SITE]: site },
      multipart: { [MESSAGE.FIELD.TRAP]: "bot" },
    });
  const own = await post(HTTP.VALUE.SAME_ORIGIN);
  expect(await own.json()).toEqual({ status: MESSAGE.STATUS.SENT });
  const other = await post("cross-site");
  expect(other.status()).toBe(HTTP.STATUS.FORBIDDEN);
});

test("the site answers a post with no form in it as a bad request", async ({
  request,
}) => {
  const empty = await request.post(MESSAGE.SEND.PATH, {
    headers: { [HTTP.HEADER.SEC_FETCH_SITE]: HTTP.VALUE.SAME_ORIGIN },
  });
  expect(empty.status()).toBe(HTTP.STATUS.BAD_REQUEST);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // Only JavaScript can get the bot check's token, so no send could pass.
  test("the form cannot be sent", async ({ page }) => {
    const contact = await openContact(page, "it");
    await expect(
      contact.getByRole("button", { name: IT.Contact.form.send })
    ).toBeDisabled();
    // Read as markup: Playwright stops scripts without telling the parser, so
    // the browser under test never draws a `noscript`.
    expect(
      await contact.locator("noscript").evaluate((each) => each.textContent)
    ).toContain(IT.Contact.form.noScript);
  });
});
