/**
 * A second cut-out for a Model's card, from another side: it stands behind the
 * Model's own. By slug, which is also its media Group; the original's name,
 * `pnpm media:cutout` makes the cut. A Model with none shows one photo. Typed
 * by string, not by slug: `CATALOG` holds it, and the slugs come from
 * `CATALOG`; models.test checks every key is a Model.
 */
export const CARD_PHOTOS: Readonly<Record<string, string>> = {
  "blue-deluxe": "blue-deluxe-02",
  "cabinet-1x12": "cabinet-1x12-07",
  "cabinet-2x12": "cabinet-2x12-06",
  // The blue combo: the same Model, built the other way.
  "overdrive-special": "overdrive-special-45",
  rocker: "rocker-01",
  "steel-string-singer": "steel-string-singer-03",
  ultraphonix: "ultraphonix-04",
};
