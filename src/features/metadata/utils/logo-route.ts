import { METADATA } from "@/features/metadata/constants/metadata";
import type {
  LogoLayout,
  LogoScheme,
} from "@/features/metadata/constants/metadata-schema";
import { HTTP } from "@/shared/constants/http";
import { fileRoute } from "./file-route";

/**
 * A logo's file name in `METADATA.PATH.LOGO`: `horizontal-auto.svg`.
 * @internal
 */
export const logoFile = (layout: LogoLayout, scheme: LogoScheme) =>
  `${layout}-${scheme}.svg`;

/**
 * allonfire's AOFLogoRoute: the `GET` and `generateStaticParams` of a route
 * serving every logo file; `svgFor` draws one layout in one scheme.
 * Every file is built at build time. A page shows it with an `<img>`, `auto`
 * to follow the viewer's theme.
 */
export const logoRoute = (
  svgFor: (layout: LogoLayout, scheme: LogoScheme) => string
) =>
  fileRoute(
    "file",
    new Map(
      Object.values(METADATA.LOGO.LAYOUT).flatMap((layout) =>
        Object.values(METADATA.LOGO.SCHEME).map(
          (scheme) => [logoFile(layout, scheme), { layout, scheme }] as const
        )
      )
    ),
    ({ layout, scheme }) =>
      new Response(svgFor(layout, scheme), {
        headers: { [HTTP.HEADER.CONTENT_TYPE]: HTTP.CONTENT_TYPE.SVG },
      })
  );
