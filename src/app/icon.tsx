import { saeLogoSvg } from "@/features/brand/utils/sae-logo-svg";
import { METADATA } from "@/features/metadata/constants/metadata";
import { HTTP } from "@/shared/constants/http";

// The tab icon: the "SAE" letters as SVG, sharp at any size, light or dark
// with the viewer's theme.
export const contentType = HTTP.CONTENT_TYPE.SVG;

const Icon = () =>
  new Response(
    saeLogoSvg({
      layout: METADATA.LOGO.LAYOUT.SQUARE,
      scheme: METADATA.LOGO.SCHEME.AUTO,
    }),
    { headers: { [HTTP.HEADER.CONTENT_TYPE]: contentType } }
  );

export default Icon;
