// @module-tag unit
import { SAE_LOGO } from "@/features/brand/constants/sae-logo";
import { METADATA } from "@/features/metadata/constants/metadata";
import { SITE } from "@/shared/constants/site";
import { saeLogoSvg } from "../sae-logo-svg";

const { dark: DARK, light: LIGHT } = SAE_LOGO.SCHEME;
const { HORIZONTAL, SQUARE } = METADATA.LOGO.LAYOUT;
const LINE_PATHS = SAE_LOGO.PATHS.filter(({ word }) => word === "line");
const SAE_PATHS = SAE_LOGO.PATHS.filter(({ word }) => word === "sae");

describe("saeLogoSvg", () => {
  it.each([
    [HORIZONTAL, SAE_LOGO.LAYOUT.horizontal],
    [SQUARE, SAE_LOGO.LAYOUT.square],
  ] as const)("draws the %s logo at its own size", (layout, geometry) => {
    const svg = saeLogoSvg({ layout, scheme: "dark" });
    expect(svg).toContain(`viewBox="0 0 ${geometry.WIDTH} ${geometry.HEIGHT}"`);
  });

  it("draws the whole wordmark side by side and only the letters square", () => {
    const horizontal = saeLogoSvg({ layout: HORIZONTAL, scheme: "dark" });
    const square = saeLogoSvg({ layout: SQUARE, scheme: "dark" });
    for (const { d } of SAE_PATHS) {
      expect(horizontal).toContain(d);
      expect(square).toContain(d);
    }
    for (const { d } of LINE_PATHS) {
      expect(horizontal).toContain(d);
      expect(square).not.toContain(d);
    }
  });

  it("sets the letters and ground of the scheme asked for", () => {
    const dark = saeLogoSvg({ layout: SQUARE, scheme: "dark" });
    const light = saeLogoSvg({ layout: SQUARE, scheme: "light" });
    expect(dark).toContain(`fill="${DARK.ground}"`);
    expect(dark).toContain(`fill="${DARK.letter}"`);
    expect(light).toContain(`fill="${LIGHT.ground}"`);
    expect(light).toContain(`fill="${LIGHT.letter}"`);
  });

  it("follows the viewer's theme when the scheme is auto", () => {
    const svg = saeLogoSvg({ layout: SQUARE, scheme: "auto" });
    expect(svg).toContain(`fill="${DARK.ground}"`);
    expect(svg).toContain("@media (prefers-color-scheme: light)");
    expect(svg).toContain(LIGHT.ground);
    expect(svg).toContain(LIGHT.letter);
  });

  it("names itself for assistive technology", () => {
    expect(saeLogoSvg({ layout: SQUARE, scheme: "dark" })).toContain(
      `<title>${SITE.NAME}</title>`
    );
  });
});
