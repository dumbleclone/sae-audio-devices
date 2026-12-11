import { ImageResponse } from "next/og";
import { BrandLogo } from "@/features/image/components/brand-logo";
import { iconImage as drawIcon } from "@/features/image/components/icon-image";
import type { MarkImage } from "@/features/image/components/mark-image";
import { ShareCard } from "@/features/image/components/share-card";
import { METADATA } from "@/features/metadata/constants/metadata";
import type { ColorScheme } from "@/features/metadata/constants/metadata-schema";
import { metadataText } from "@/features/metadata/utils/app-metadata";
import { SITE } from "@/shared/constants/site";
import { imageFonts } from "./image-fonts";

/**
 * allonfire's aofAppImages bound to SAE: the images the site generates at
 * build. Icons draw the square logo's dark scheme on its own ground (no icon
 * follows the viewer's theme).
 */
export const iconImage = (icon: { edge: number; inset: number }) =>
  drawIcon(icon, {
    ground: METADATA.THEME_COLOR.COLOR.dark,
    mark: (edge) => (
      <BrandLogo
        height={edge}
        layout={METADATA.LOGO.LAYOUT.SQUARE}
        scheme={METADATA.COLOR_SCHEME.DARK}
      />
    ),
  });

/** How the mark looks on a launch screen in a scheme. */
export const launchScreen = (scheme: ColorScheme): MarkImage => ({
  ground: METADATA.THEME_COLOR.COLOR[scheme],
  mark: (edge) => (
    <BrandLogo
      height={edge}
      layout={METADATA.LOGO.LAYOUT.SQUARE}
      rounded
      scheme={scheme}
    />
  ),
});

/** The link-preview card, the same for Open Graph and X, in the `[locale]` the image file sits under. */
export const shareImage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const [{ locale }, fonts] = await Promise.all([params, imageFonts()]);
  return new ImageResponse(
    <ShareCard
      description={metadataText(locale)("description")}
      headline={SITE.NAME}
    />,
    { ...METADATA.SHARE_IMAGE.SIZE, fonts }
  );
};
