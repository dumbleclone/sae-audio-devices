// @module-tag unit
import EN from "@/features/i18n/translations/en.json" with { type: "json" };
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { resolveMediaImage } from "@/features/media/utils/media-entry";
import { publishedStem } from "@/features/media/utils/published-stem";
import { CATALOG } from "../../constants/catalog";
import {
  modelBySlug,
  modelHref,
  modelMorphName,
  modelsInSection,
} from "../models";

const { AMPLIFIERS, CABINETS } = CATALOG.SECTION;

const slugs = (section: Parameters<typeof modelsInSection>[0]) =>
  modelsInSection(section).map(({ slug }) => slug);

describe("the catalog", () => {
  it("lists amplifiers and accessories together, cabinets apart", () => {
    expect(slugs(AMPLIFIERS)).toEqual([
      "overdrive-special",
      "steel-string-singer",
      "blue-deluxe",
      "ultraphonix",
      "rocker",
      "dumblelator",
    ]);
    expect(slugs(CABINETS)).toEqual(["cabinet-1x12", "cabinet-2x12"]);
  });

  it("finds a Model with its slug", () => {
    expect(modelBySlug("ultraphonix", AMPLIFIERS)).toMatchObject({
      kind: "amplifier",
      name: "Ultraphonix",
      slug: "ultraphonix",
    });
  });

  it("refuses a Model under the wrong section and an unknown slug", () => {
    expect(modelBySlug("cabinet-1x12", AMPLIFIERS)).toBeUndefined();
    expect(modelBySlug("nope", CABINETS)).toBeUndefined();
  });

  it("addresses a Model's page under its section", () => {
    expect(modelHref("dumblelator").pathname).toBe(AMPLIFIERS.ROUTE.MODEL.PATH);
    expect(modelHref("cabinet-1x12").pathname).toBe(CABINETS.ROUTE.MODEL.PATH);
  });

  it("has words for every Model in both languages", () => {
    for (const slug of CATALOG.SLUG) {
      expect(IT.Models).toHaveProperty([slug, "summary"]);
      expect(EN.Models).toHaveProperty([slug, "summary"]);
    }
  });

  it("has a published file for every photo it names", () => {
    for (const slug of CATALOG.SLUG) {
      const { front, gallery } = CATALOG.MODEL[slug];
      const photos = [front, ...gallery];
      expect(photos.length).toBeGreaterThan(1);
      for (const photo of photos) {
        const { group } = photo;
        expect(() =>
          resolveMediaImage(group, publishedStem(photo))
        ).not.toThrow();
      }
    }
  });
});

describe("the cards' second photos", () => {
  it("belong to a Model and are published as a cut-out", () => {
    for (const [slug, stem] of Object.entries(CATALOG.CARD_PHOTOS)) {
      expect(CATALOG.SLUG).toContain(slug);
      expect(() =>
        resolveMediaImage(
          slug,
          publishedStem({ cutout: true, group: slug, stem })
        )
      ).not.toThrow();
    }
  });
});

describe("modelMorphName", () => {
  it("is per language, so switching it morphs nothing", () => {
    const [slug] = CATALOG.SLUG;
    expect(modelMorphName("it", slug)).not.toBe(modelMorphName("en", slug));
  });
});
