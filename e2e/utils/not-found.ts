import { expect, type Page } from "@playwright/test";
import { HTTP } from "../../src/shared/constants/http";

/** `path` answers 404 under the site's not-found heading, `title`. */
export const expectNotFound = async (
  page: Page,
  path: string,
  title: string
) => {
  const response = await page.goto(path);
  expect(response?.status()).toBe(HTTP.STATUS.NOT_FOUND);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
};
