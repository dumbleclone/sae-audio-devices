// @module-tag unit
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { METADATA } from "@/features/metadata/constants/metadata";
import { HTTP } from "@/shared/constants/http";
import { SITE } from "@/shared/constants/site";
import { manifestIcons, siteManifest } from "../manifest";

vi.mock("@/environment/environment", () => ({
  env: { SITE_INDEXING: "indexed", SITE_URL: "https://x.dev" },
}));

const manifest = siteManifest();
const { dark: DARK, light: LIGHT } = METADATA.THEME_COLOR.COLOR;

describe("siteManifest", () => {
  it("opens installed in its own window, at the root", () => {
    expect(manifest).toMatchObject({
      display: "standalone",
      id: METADATA.PATH.ROOT,
      scope: METADATA.PATH.ROOT,
      start_url: METADATA.PATH.ROOT,
    });
  });

  it("is named for the site in Italian, its splash on the light ground", () => {
    expect(manifest).toMatchObject({
      background_color: LIGHT,
      description: IT.Metadata.description,
      lang: "it",
      name: SITE.SPLASH_NAME,
      short_name: SITE.NAME,
    });
  });

  it("is themed with the dark ground, for Android's navigation bar", () => {
    expect(manifest).toMatchObject({
      color_scheme_dark: { background_color: DARK, theme_color: DARK },
      theme_color: DARK,
    });
  });

  it("lists every manifest icon where the route serves it", () => {
    expect(manifest.icons).toEqual(manifestIcons());
    expect(manifestIcons()).toEqual(
      Object.values(METADATA.ICON.MANIFEST).map(({ edge, file, purpose }) => ({
        purpose,
        sizes: `${edge}x${edge}`,
        src: `${METADATA.PATH.MANIFEST_ICON}/${file}`,
        type: HTTP.CONTENT_TYPE.PNG,
      }))
    );
  });
});
