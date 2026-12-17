import { saeLogoSvg } from "@/features/brand/utils/sae-logo-svg";
import { logoRoute } from "@/features/metadata/utils/logo-route";

// The folder METADATA.PATH.LOGO names: the logo in each layout and scheme,
// for a page's `<img>`.
export const { GET, generateStaticParams } = logoRoute((layout, scheme) =>
  saeLogoSvg({ layout, scheme })
);
