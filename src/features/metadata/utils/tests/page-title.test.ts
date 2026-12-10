// @module-tag unit
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { SEPARATOR } from "@/shared/constants/separators";
import { SITE } from "@/shared/constants/site";
import { pageTitle } from "../page-title";

describe("pageTitle", () => {
  it("puts the page first, then the site", () => {
    const page = IT.Common.NotFound.title;
    expect(pageTitle(page, SITE.NAME)).toBe(
      `${page}${SEPARATOR.TITLE}${SITE.NAME}`
    );
  });

  it("joins them with an en dash, allonfire's separator", () => {
    expect(pageTitle("Cabinet", "SAE")).toBe("Cabinet – SAE");
  });

  it("builds Next's title template from %s", () => {
    expect(pageTitle("%s", "SAE")).toBe(`%s${SEPARATOR.TITLE}SAE`);
  });
});
