// @module-tag unit
import { ROUTE } from "@/features/i18n/constants/route";
import EN from "@/features/i18n/translations/en.json" with { type: "json" };
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { METADATA } from "@/features/metadata/constants/metadata";
import { SITE } from "@/shared/constants/site";
import { layoutMetadata, metadataText, pageOpenGraph } from "../app-metadata";
import { pageTitle } from "../page-title";

const { ORIGIN } = vi.hoisted(() => ({ ORIGIN: "https://x.dev" }));
vi.mock("@/environment/environment", () => ({
  env: { SITE_INDEXING: "indexed", SITE_URL: ORIGIN },
}));

describe("app metadata", () => {
  it("gives the layout the site's name, its title template and its description", () => {
    const metadata = layoutMetadata("en");
    expect(metadata.title).toEqual({
      default: SITE.NAME,
      template: pageTitle("%s", SITE.NAME),
    });
    expect(metadata.description).toBe(EN.Metadata.description);
    expect(metadata.metadataBase).toEqual(new URL(ORIGIN));
    expect(metadata.alternates?.canonical).toBe(
      new URL("en", `${ORIGIN}/`).href
    );
  });

  it("labels the iOS home-screen icon with the full name", () => {
    expect(layoutMetadata("it").appleWebApp).toMatchObject({
      title: SITE.NAME,
    });
  });

  it("reads the description in Italian for an unrouted locale", () => {
    expect(metadataText("xx")("description")).toBe(IT.Metadata.description);
  });

  it("puts og:url on the path next-intl serves in each language", () => {
    const { IT: italian, PATH } = ROUTE.LAB;
    expect(pageOpenGraph(PATH, "it").url).toBe(italian);
    expect(pageOpenGraph(PATH, "en").url).toBe(`/en${PATH}`);
    expect(pageOpenGraph(ROUTE.HOME.PATH, "it").url).toBe(METADATA.PATH.ROOT);
  });
});
