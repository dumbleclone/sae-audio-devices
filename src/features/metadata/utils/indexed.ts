import type { Metadata, MetadataRoute } from "next";
import { type AppHref, getPathname } from "@/features/i18n/navigation";
import { type Locale, routing } from "@/features/i18n/routing";
import { METADATA } from "@/features/metadata/constants/metadata";
import type { SiteIndexing } from "@/features/metadata/constants/metadata-schema";
import { objectFromEntries } from "@/shared/utils/object";

/** A path's absolute URL in `locale`, as the as-needed prefix serves it. */
const localizedUrl = (path: AppHref, locale: Locale, siteUrl: string) =>
  new URL(getPathname({ href: path, locale }), siteUrl).href;

/** Every language's absolute URL of `path`. */
const languagesFor = (path: AppHref, siteUrl: string) =>
  objectFromEntries(
    routing.locales.map(
      (locale) => [locale, localizedUrl(path, locale, siteUrl)] as const
    )
  );

/**
 * robots.txt. Never `Disallow: /`: it would hide an unindexed deployment's
 * noindex from search engines and block link-preview bots that obey it.
 */
export const robotsFor = (
  indexing: SiteIndexing,
  siteUrl: string
): MetadataRoute.Robots => ({
  rules: { allow: METADATA.PATH.ROOT, userAgent: "*" },
  ...(indexing === METADATA.INDEXING.INDEXED
    ? { sitemap: new URL(METADATA.PATH.SITEMAP, siteUrl).href }
    : {}),
});

/**
 * Canonical in the page's own language (an Italian canonical on `/en` would
 * drop the English page from search), every language as an alternate, and
 * `x-default` on Italian.
 */
export const alternatesFor = (
  path: AppHref,
  locale: Locale,
  siteUrl: string
): Metadata["alternates"] => ({
  canonical: localizedUrl(path, locale, siteUrl),
  languages: {
    ...languagesFor(path, siteUrl),
    [METADATA.HREFLANG.DEFAULT]: localizedUrl(
      path,
      routing.defaultLocale,
      siteUrl
    ),
  },
});

/** One entry per path, in Italian, with every language as an alternate. */
export const sitemapEntries = (
  paths: readonly AppHref[],
  siteUrl: string
): MetadataRoute.Sitemap =>
  paths.map((path) => ({
    alternates: { languages: languagesFor(path, siteUrl) },
    url: localizedUrl(path, routing.defaultLocale, siteUrl),
  }));
