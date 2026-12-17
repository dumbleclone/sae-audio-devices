import type { Locale } from "@/features/i18n/routing";
// Relative: next.config.ts imports this file, and Node resolves no `@/` alias there.
import { ROUTE } from "../../i18n/constants/route";

/** The OS themes `prefers-color-scheme` reports. */
const COLOR_SCHEME = { DARK: "dark", LIGHT: "light" } as const;

/**
 * Whether search engines can list the site's pages. Only production is
 * indexed; an unindexed deployment still gives link previews.
 */
const INDEXING = {
  INDEXED: "indexed",
  UNINDEXED: "unindexed",
} as const;

/**
 * The PNG icons the site generates. `inset` is the share of the edge the logo
 * fills on its opaque ground: the apple-touch-icon is the square logo edge to
 * edge (its own ground and margins clear the corners iOS rounds).
 */
const ICON = {
  APPLE: { edge: 180, inset: 1 },
  /**
   * The manifest's icons. A maskable icon keeps the logo inside Android's
   * safe circle (66 of an adaptive icon's 108dp).
   */
  MANIFEST: {
    LARGE: { edge: 512, file: "large.png", inset: 1, purpose: "any" },
    MASKABLE: {
      edge: 512,
      file: "maskable.png",
      inset: 0.65,
      purpose: "maskable",
    },
    SMALL: { edge: 192, file: "small.png", inset: 1, purpose: "any" },
  },
} as const;

const LAUNCH_ORIENTATION = {
  LANDSCAPE: "landscape",
  PORTRAIT: "portrait",
} as const;

/**
 * Every iPhone and iPad on iOS/iPadOS 26-27, one entry per CSS size and
 * ratio (allonfire's list, checked 2026-10-08). Add a size when Apple ships
 * one; the launch screens and their links follow.
 */
const LAUNCH_DEVICES = [
  // iPhone
  { height: 956, ratio: 3, width: 440 }, // 16/17 Pro Max
  { height: 932, ratio: 3, width: 430 }, // 14 Pro Max, 15 Plus/Pro Max, 16 Plus
  { height: 926, ratio: 3, width: 428 }, // 12/13 Pro Max, 14 Plus
  { height: 912, ratio: 3, width: 420 }, // Air
  { height: 896, ratio: 3, width: 414 }, // 11 Pro Max
  { height: 896, ratio: 2, width: 414 }, // 11
  { height: 874, ratio: 3, width: 402 }, // 16 Pro, 17, 17 Pro, 18 Pro
  { height: 852, ratio: 3, width: 393 }, // 14 Pro, 15, 15 Pro, 16
  { height: 844, ratio: 3, width: 390 }, // 12, 13, 14, 16e, 17e
  { height: 812, ratio: 3, width: 375 }, // 11 Pro, 12 mini, 13 mini
  { height: 667, ratio: 2, width: 375 }, // SE 2nd/3rd gen
  // iPad
  { height: 1376, ratio: 2, width: 1032 }, // Pro 13" M4/M5
  { height: 1366, ratio: 2, width: 1024 }, // Air 13", Pro 12.9"
  { height: 1210, ratio: 2, width: 834 }, // Pro 11" M4/M5
  { height: 1194, ratio: 2, width: 834 }, // Pro 11" gen 1-4
  { height: 1180, ratio: 2, width: 820 }, // Air 4/5, Air 11", iPad 10th/A16
  { height: 1112, ratio: 2, width: 834 }, // Air 3, Pro 10.5"
  { height: 1080, ratio: 2, width: 810 }, // iPad 8th/9th
  { height: 1133, ratio: 2, width: 744 }, // mini 6/A17 Pro
  { height: 1024, ratio: 2, width: 768 }, // mini 5
] as const satisfies readonly { width: number; height: number; ratio: 2 | 3 }[];

/**
 * The logo as the site's pages show it (`PATH.LOGO`): square or horizontal,
 * in either scheme or `auto`, which follows the viewer's theme.
 */
const LOGO = {
  LAYOUT: { HORIZONTAL: "horizontal", SQUARE: "square" },
  SCHEME: { ...COLOR_SCHEME, AUTO: "auto" },
} as const;

/** Open Graph wants `language_TERRITORY`; each language's main region. */
const OG_LOCALE = {
  en: "en_US",
  it: "it_IT",
} as const satisfies Record<Locale, string>;

/** What the site says about its pages: to search engines and link previews. */
export const METADATA = {
  COLOR_SCHEME,
  /** The `hreflang` of the alternate a visitor of any other language gets. */
  HREFLANG: { DEFAULT: "x-default" },
  ICON,
  /** The families the generated images set text in: the site's own two. */
  IMAGE_FONT: { HEADING: "Russo One", TEXT: "Poppins" },
  INDEXING,
  LAUNCH: {
    DEVICES: LAUNCH_DEVICES,
    /** The share of a launch screen's shortest edge the mark fills. */
    MARK_SHARE: 0.4,
    ORIENTATION: LAUNCH_ORIENTATION,
  },
  LOGO,
  OG_LOCALE,
  /** Both schemes, as a page's `color-scheme` names them: it renders in either. */
  PAGE_COLOR_SCHEME: `${COLOR_SCHEME.LIGHT} ${COLOR_SCHEME.DARK}`,
  /** Where Next serves each metadata file. */
  PATH: {
    APPLE_ICON: "/apple-icon",
    FAVICON: "/favicon.ico",
    ICON: "/icon",
    /** The folder of the iOS launch screens, one PNG per device and scheme. */
    LAUNCH_SCREEN: "/launch",
    /** The folder of the logo as SVG, each layout and scheme, for pages. */
    LOGO: "/logo",
    MANIFEST: "/manifest.webmanifest",
    /** The folder of the manifest's PNG icons. */
    MANIFEST_ICON: "/manifest-icon",
    OPENGRAPH_IMAGE: "/opengraph-image",
    ROBOTS: "/robots.txt",
    ROOT: ROUTE.HOME.PATH,
    SITEMAP: "/sitemap.xml",
    TWITTER_IMAGE: "/twitter-image",
  },
  /** The robots directive an unindexed deployment sends, as meta tag. */
  ROBOTS: { NOINDEX: "noindex, nofollow" },
  /** The link-preview image: what Open Graph and X both show uncropped. */
  SHARE_IMAGE: { SIZE: { height: 630, width: 1200 } },
  /**
   * Each scheme's page ground (theme.css `--background`), for the browser's
   * bars before the CSS loads.
   */
  THEME_COLOR: {
    COLOR: { dark: "#0d0d0d", light: "#f8f5f0" },
    /** The meta tag a browser colours its bars from. */
    NAME: "theme-color",
  },
} as const;
