// @module-tag unit
import { readFileSync } from "node:fs";
import { routing } from "../../routing";

describe("translations", () => {
  it.each(routing.locales)("writes %s with curly apostrophes", (locale) => {
    const text = readFileSync(
      new URL(`../../translations/${locale}.json`, import.meta.url),
      "utf8"
    );
    expect(text).not.toContain("'");
  });
});
