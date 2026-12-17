import { SAE_LOGO } from "@/features/brand/constants/sae-logo";
import { saeLogoSvg } from "@/features/brand/utils/sae-logo-svg";
import type {
  ColorScheme,
  LogoLayout,
} from "@/features/metadata/constants/metadata-schema";
import { svgDataUrl } from "@/shared/utils/svg-data-url";

/**
 * allonfire's AOFBrandLogo: the logo for `ImageResponse` (Satori), the same
 * drawing as `saeLogoSvg`, as a background image at a height in pixels (the
 * width follows the layout). SAE's logo is paths only, so the whole SVG is
 * the background: no text to set, no font to load.
 */
export const BrandLogo = ({
  height,
  layout,
  rounded = false,
  scheme,
}: {
  height: number;
  layout: LogoLayout;
  /** Rounded corners, for a logo on a page or card; an icon fills its square. */
  rounded?: boolean;
  scheme: ColorScheme;
}) => {
  const { HEIGHT, RADIUS, WIDTH } = SAE_LOGO.LAYOUT[layout];
  const scale = height / HEIGHT;
  return (
    <div
      style={{
        backgroundImage: `url(${svgDataUrl(saeLogoSvg({ layout, scheme }))})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "100% 100%",
        borderRadius: rounded ? RADIUS * scale : 0,
        display: "flex",
        height,
        overflow: "hidden",
        width: WIDTH * scale,
      }}
    />
  );
};
