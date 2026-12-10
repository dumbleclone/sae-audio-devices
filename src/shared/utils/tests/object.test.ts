// @module-tag unit
import { objectFromEntries } from "../object";

describe("objectFromEntries", () => {
  it("builds the record from its entries, keys kept", () => {
    const record = objectFromEntries(
      (["it", "en"] as const).map(
        (locale) => [locale, locale.toUpperCase()] as const
      )
    );
    expect(record).toEqual({ en: "EN", it: "IT" });
    expectTypeOf(record).toEqualTypeOf<Record<"it" | "en", string>>();
  });
});
