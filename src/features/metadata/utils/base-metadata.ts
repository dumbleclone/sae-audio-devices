import type { Metadata, Viewport } from "next";
import { type Locale, routing } from "@/features/i18n/routing";
import { METADATA } from "@/features/metadata/constants/metadata";
import type { SiteIndexing } from "@/features/metadata/constants/metadata-schema";
import { colorSchemeMedia } from "@/features/metadata/utils/color-scheme-media";
import { HTTP } from "@/shared/constants/http";
import { SITE } from "@/shared/constants/site";
import { launchScreenLinks } from "./launch-screens";

/** The share image at the path Next serves that file from, under the locale. */
const imagesAt = (path: string, locale: Locale) => ({
  images: [
    {
      ...METADATA.SHARE_IMAGE.SIZE,
      alt: SITE.SHARE_IMAGE_ALT,
      type: HTTP.CONTENT_TYPE.PNG,
      url: `/${locale}${path}`,
    },
  ],
});

/**
 * allonfire's AOFBaseMetadata (the install hint left out): what the root layout says the same way on
 * every page. The images are named here, not left to the file convention,
 * which a page's own `openGraph` would drop (Next merges a segment's image
 * files only into that segment's metadata). The cost: their URLs carry no
 * `?<hash>`, so a link-preview cache keeps an old card until its own expiry.
 */
export const baseMetadata = (locale: Locale, indexing: SiteIndexing) =>
  ({
    appleWebApp: {
      capable: true,
      startupImage: launchScreenLinks(),
      // Readable in both themes; black-translucent keeps white text and is
      // buggy on iOS 26.1+ (WebKit 301994, 305546).
      statusBarStyle: "default",
      title: SITE.NAME,
    },
    applicationName: SITE.NAME,
    formatDetection: { address: false, email: false, telephone: false },
    openGraph: {
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => METADATA.OG_LOCALE[other]),
      ...imagesAt(METADATA.PATH.OPENGRAPH_IMAGE, locale),
      locale: METADATA.OG_LOCALE[locale],
      siteName: SITE.NAME,
      type: "website",
      // Resolved against metadataBase and the current path.
      url: "./",
    },
    other: {
      // Next 15+ emits only mobile-web-app-capable for `capable`; iOS shows
      // launch screens only with Apple's own tag.
      "apple-mobile-web-app-capable": "yes",
      // Every language ships; a browser's machine translation would only
      // rewrite React's DOM under it.
      google: "notranslate",
    },
    robots:
      indexing === METADATA.INDEXING.INDEXED
        ? { follow: true, index: true }
        : { follow: false, index: false },
    twitter: {
      card: "summary_large_image",
      ...imagesAt(METADATA.PATH.TWITTER_IMAGE, locale),
    },
  }) satisfies Metadata;

/**
 * allonfire's AOFBaseViewport: both colour schemes, a theme colour per scheme
 * from its ground, and the page drawn edge to edge (`viewport-fit=cover`),
 * the only way iOS reports the safe-area insets base.css turns into the
 * page's gutters.
 */
export const baseViewport = {
  colorScheme: METADATA.PAGE_COLOR_SCHEME,
  themeColor: Object.values(METADATA.COLOR_SCHEME).map((scheme) => ({
    color: METADATA.THEME_COLOR.COLOR[scheme],
    media: colorSchemeMedia(scheme),
  })),
  viewportFit: "cover",
} satisfies Viewport;
