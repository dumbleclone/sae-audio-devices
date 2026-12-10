// @module-tag unit
import { METADATA } from "@/features/metadata/constants/metadata";
import { alternatesFor, robotsFor, sitemapEntries } from "../indexed";

const ORIGIN = "https://x.dev";
const ITALIAN = new URL(METADATA.PATH.ROOT, ORIGIN).href;
const ENGLISH = new URL("en", ITALIAN).href;

describe("indexing helpers", () => {
  it("lists the sitemap only when indexed", () => {
    expect(robotsFor(METADATA.INDEXING.INDEXED, ORIGIN).sitemap).toBe(
      new URL(METADATA.PATH.SITEMAP, ORIGIN).href
    );
    expect(
      robotsFor(METADATA.INDEXING.UNINDEXED, ORIGIN).sitemap
    ).toBeUndefined();
  });

  it("never disallows crawling, so a noindex stays visible", () => {
    expect(robotsFor(METADATA.INDEXING.UNINDEXED, ORIGIN).rules).toEqual({
      allow: METADATA.PATH.ROOT,
      userAgent: "*",
    });
  });

  it("gives Italian the unprefixed URL, English /en, and x-default Italian", () => {
    const languages = { en: ENGLISH, it: ITALIAN, "x-default": ITALIAN };
    expect(alternatesFor(METADATA.PATH.ROOT, "it", ORIGIN)).toEqual({
      canonical: ITALIAN,
      languages,
    });
    expect(alternatesFor(METADATA.PATH.ROOT, "en", ORIGIN)).toEqual({
      canonical: ENGLISH,
      languages,
    });
  });

  it("writes one sitemap entry per path with both languages", () => {
    expect(sitemapEntries([METADATA.PATH.ROOT], ORIGIN)).toEqual([
      { alternates: { languages: { en: ENGLISH, it: ITALIAN } }, url: ITALIAN },
    ]);
  });
});
