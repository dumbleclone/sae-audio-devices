import type { MetadataRoute } from "next";
import { routing } from "@/features/i18n/routing";
import { METADATA } from "@/features/metadata/constants/metadata";
import { HTTP } from "@/shared/constants/http";
import { SITE } from "@/shared/constants/site";
import { metadataText } from "./app-metadata";

/**
 * The manifest's `icons`, where `app/manifest-icon/[icon]` serves them.
 * @internal
 */
export const manifestIcons = () =>
  Object.values(METADATA.ICON.MANIFEST).map(({ edge, file, purpose }) => ({
    purpose,
    sizes: `${edge}x${edge}`,
    src: `${METADATA.PATH.MANIFEST_ICON}/${file}`,
    type: HTTP.CONTENT_TYPE.PNG,
  }));

/**
 * allonfire's aofManifest: the web manifest. Only discovered at the root,
 * so it is in the default language. `display: "standalone"`: installed, the
 * site opens in its own window. `theme_color` is the dark ground in both
 * schemes (Chrome colours Android's navigation bar from it);
 * `color_scheme_dark` is the W3C draft's dark override, which no browser
 * reads yet and Next's type does not know.
 */
export const siteManifest = (): MetadataRoute.Manifest & {
  color_scheme_dark: { background_color: string; theme_color: string };
} => {
  const { dark, light } = METADATA.THEME_COLOR.COLOR;
  return {
    background_color: light,
    color_scheme_dark: { background_color: dark, theme_color: dark },
    description: metadataText(routing.defaultLocale)("description"),
    dir: "ltr",
    display: "standalone",
    icons: manifestIcons(),
    id: METADATA.PATH.ROOT,
    lang: routing.defaultLocale,
    name: SITE.SPLASH_NAME,
    scope: METADATA.PATH.ROOT,
    short_name: SITE.NAME,
    start_url: METADATA.PATH.ROOT,
    theme_color: dark,
  };
};
