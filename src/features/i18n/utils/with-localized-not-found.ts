import type { NextConfig } from "next";
import { NEXT } from "../../../shared/constants/next";
import { METADATA } from "../../metadata/constants/metadata";
import type { routing as siteRouting } from "../routing";

/** Stripped from a kept path before it is matched as the first segment. */
const LEADING_SLASH = /^\//;
/** The characters a regular expression reads as syntax; escaped in a kept path. */
const REGEX_SYNTAX = /[.*+?^${}()|[\]\\]/g;
/**
 * Next's own assets and the metadata routes outside `[locale]`: never a page.
 * `launch`, `logo` and `manifest-icon` are folders of generated files
 * (allonfire's `CORE_ROUTES`).
 */
const KEPT_ROUTES = [
  NEXT.ROOT,
  METADATA.PATH.ICON,
  METADATA.PATH.APPLE_ICON,
  METADATA.PATH.LAUNCH_SCREEN,
  METADATA.PATH.LOGO,
  METADATA.PATH.MANIFEST_ICON,
];

type Options = {
  /** The site's next-intl routing: its languages and the default one. */
  routing: typeof siteRouting;
  /** Further paths served outside `[locale]`, left alone. */
  keep?: readonly string[];
};

/**
 * Gives every unknown URL the site's designed 404. The root layout sits under
 * `[locale]`, which matches any first segment: a path the proxy skips (one
 * with a dot) reaches the layout with that segment as its locale, the request
 * config calls `notFound()` with no boundary above the root layout, and Next
 * answers its bare error shell.
 *
 * This rewrite runs after files and static routes and before dynamic ones: a
 * path whose first segment is not a language is rendered under the default
 * language, where the catch-all shows the not-found page, with a 404.
 */
export const withLocalizedNotFound = (
  config: NextConfig,
  { keep = [], routing }: Options
): NextConfig => {
  const kept = [...routing.locales, ...KEPT_ROUTES, ...keep]
    .map((path) =>
      path.replace(LEADING_SLASH, "").replace(REGEX_SYNTAX, "\\$&")
    )
    .join("|");
  const toDefaultLanguage = {
    destination: `/${routing.defaultLocale}/:path`,
    // Next matches a source case-insensitively and routes case-sensitively:
    // `(?-i:` keeps `/EN/x.png` from passing as `en` into a bare 404.
    source: `/:path((?!(?-i:${kept})(?:/|$)).*)`,
  };
  return {
    ...config,
    rewrites: async () => {
      const own = (await config.rewrites?.()) ?? [];
      // Last, so the site's own rewrites answer first.
      return Array.isArray(own)
        ? {
            afterFiles: [...own, toDefaultLanguage],
            beforeFiles: [],
            fallback: [],
          }
        : {
            ...own,
            afterFiles: [...(own.afterFiles ?? []), toDefaultLanguage],
          };
    },
  };
};
