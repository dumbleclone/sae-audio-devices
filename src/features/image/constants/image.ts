import { METADATA } from "@/features/metadata/constants/metadata";

const { dark: DARK, light: LIGHT } = METADATA.THEME_COLOR.COLOR;

/**
 * The colours generated images are drawn in: the light theme's (theme.css),
 * since a link preview shows on any background. The band is the accent red.
 */
export const IMAGE = {
  SHARE_CARD: {
    BAND: "#b8322b",
    COLORS: {
      background: LIGHT,
      foreground: DARK,
      mutedForeground: "#5c5c5c",
    },
  },
} as const;
