import type { Page } from "@playwright/test";

/** The style properties a token is compared on. */
type TokenProperty = "backgroundColor" | "fontFamily";

/**
 * What the CSS token `name` resolves to as `property`, read through a probe
 * element, so a hex token and the browser's rgb compare.
 */
export const tokenValue = (
  page: Page,
  property: TokenProperty,
  name: `--${string}`
) =>
  page.evaluate(
    ([styleProperty, token]) => {
      const probe = document.createElement("div");
      probe.style[styleProperty] = `var(${token})`;
      document.body.append(probe);
      const value = getComputedStyle(probe)[styleProperty];
      probe.remove();
      return value;
    },
    [property, name] as const
  );

/** The body's background next to the `--background` token's. */
export const bodyBackground = async (page: Page) => ({
  body: await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor
  ),
  token: await tokenValue(page, "backgroundColor", "--background"),
});
