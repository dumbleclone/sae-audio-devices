"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { METADATA } from "@/features/metadata/constants/metadata";
import { colorSchemeMedia } from "@/features/metadata/utils/color-scheme-media";

/**
 * allonfire's AOFThemeColor: colours the browser's bars (an installed site's
 * status bar) for the theme on screen. It adds a theme-colour tag with no
 * media, holding the colour of the theme on screen, first in the head, since
 * a browser takes the first tag that applies. When the device switches
 * theme, an installed Android app rebuilds its screen in the manifest's
 * colour and Chrome repaints only when the page's colour changes, so the tag
 * takes the other colour and goes straight back.
 */
export const ThemeColor = () => {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    // Not the schema: zod would ship to every page for one comparison.
    const shown = Object.values(METADATA.COLOR_SCHEME).find(
      (scheme) => scheme === resolvedTheme
    );
    if (!shown) {
      return;
    }
    const viewportTags = `meta[name="${METADATA.THEME_COLOR.NAME}"]`;
    const ofShown = `[media="${colorSchemeMedia(shown)}"]`;
    const source = document.querySelector<HTMLMetaElement>(
      `${viewportTags}${ofShown}`
    );
    const other = document.querySelector<HTMLMetaElement>(
      `${viewportTags}[media]:not(${ofShown})`
    );
    if (!(source && other)) {
      return;
    }
    const tag = document.createElement("meta");
    tag.name = METADATA.THEME_COLOR.NAME;
    tag.content = source.content;
    document.head.prepend(tag);
    const repaint = () => {
      tag.content = other.content;
      tag.content = source.content;
    };
    const device = window.matchMedia(
      colorSchemeMedia(METADATA.COLOR_SCHEME.DARK)
    );
    device.addEventListener("change", repaint);
    return () => {
      device.removeEventListener("change", repaint);
      tag.remove();
    };
  }, [resolvedTheme]);

  return null;
};
