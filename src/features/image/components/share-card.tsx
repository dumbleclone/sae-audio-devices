import { IMAGE } from "@/features/image/constants/image";
import { METADATA } from "@/features/metadata/constants/metadata";
import { BrandLogo } from "./brand-logo";

/** The card's geometry, in pixels of its 1200x630. */
const CARD = {
  BAND: 20,
  DESCRIPTION: 32,
  GAP: 64,
  GUTTER: 80,
  HEADLINE: 66,
  /** The logo's height: square, so its width too. */
  LOGO: 300,
  TEXT_GAP: 24,
} as const;

/**
 * allonfire's AOFShareCard in SAE's look: a link-preview card (Open Graph and
 * X, 1200x630) for `ImageResponse` (Satori: flex, inline styles). The accent
 * band along the top, the square logo (dark and rounded, so it reads on any
 * background) beside the site's name and its description.
 */
export const ShareCard = ({
  description,
  headline,
}: {
  description: string;
  headline: string;
}) => (
  <div
    style={{
      background: IMAGE.SHARE_CARD.COLORS.background,
      color: IMAGE.SHARE_CARD.COLORS.foreground,
      display: "flex",
      flexDirection: "column",
      fontFamily: METADATA.IMAGE_FONT.TEXT,
      height: "100%",
      width: "100%",
    }}
  >
    <div style={{ background: IMAGE.SHARE_CARD.BAND, height: CARD.BAND }} />
    <div
      style={{
        alignItems: "center",
        display: "flex",
        flex: 1,
        gap: CARD.GAP,
        padding: `0 ${CARD.GUTTER}px`,
      }}
    >
      <BrandLogo
        height={CARD.LOGO}
        layout={METADATA.LOGO.LAYOUT.SQUARE}
        rounded
        scheme={METADATA.COLOR_SCHEME.DARK}
      />
      {/* Takes the width the logo leaves, so the text wraps inside the card. */}
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          gap: CARD.TEXT_GAP,
        }}
      >
        <span
          style={{
            fontFamily: METADATA.IMAGE_FONT.HEADING,
            fontSize: CARD.HEADLINE,
            lineHeight: 1.1,
          }}
        >
          {headline}
        </span>
        <span
          style={{
            color: IMAGE.SHARE_CARD.COLORS.mutedForeground,
            fontSize: CARD.DESCRIPTION,
            lineHeight: 1.35,
          }}
        >
          {description}
        </span>
      </div>
    </div>
  </div>
);
