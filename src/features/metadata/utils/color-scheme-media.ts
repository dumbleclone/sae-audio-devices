import type { ColorScheme } from "@/features/metadata/constants/metadata-schema";

/** The media query a theme colour tag or a launch screen carries for a scheme. */
export const colorSchemeMedia = (scheme: ColorScheme) =>
  `(prefers-color-scheme: ${scheme})`;
