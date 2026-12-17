// @module-tag unit
import { ROUTE } from "@/features/i18n/constants/route";
import { localizedHref } from "../localized-href";

describe("localizedHref", () => {
  it("keeps a page without params as its path", () => {
    expect(localizedHref(ROUTE.LAB.PATH, {})).toBe(ROUTE.LAB.PATH);
  });

  it("carries the Model, and nothing else, to a Model's page", () => {
    expect(
      localizedHref(ROUTE.AMPLIFIERS.MODEL.PATH, {
        locale: "it",
        model: "ultraphonix",
      })
    ).toEqual({
      params: { model: "ultraphonix" },
      pathname: ROUTE.AMPLIFIERS.MODEL.PATH,
    });
    expect(
      localizedHref(ROUTE.CABINETS.MODEL.PATH, { model: "cabinet-1x12" })
    ).toEqual({
      params: { model: "cabinet-1x12" },
      pathname: ROUTE.CABINETS.MODEL.PATH,
    });
  });

  it('refuses a Model\'s page that has no Model, instead of writing "undefined"', () => {
    expect(() => localizedHref(ROUTE.AMPLIFIERS.MODEL.PATH, {})).toThrow(
      ROUTE.AMPLIFIERS.MODEL.PATH
    );
  });
});
