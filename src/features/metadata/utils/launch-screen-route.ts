import {
  type MarkImage,
  markImage,
} from "@/features/image/components/mark-image";
import { METADATA } from "@/features/metadata/constants/metadata";
import type { ColorScheme } from "@/features/metadata/constants/metadata-schema";
import { fileRoute } from "./file-route";
import { launchScreenFile, launchScreenVariants } from "./launch-screens";

/**
 * allonfire's AOFLaunchScreenRoute: the `GET` and `generateStaticParams` of
 * a route serving every launch screen; `image` says how
 * the mark looks in a colour scheme. Each screen is that scheme's mark,
 * centred at `METADATA.LAUNCH.MARK_SHARE` of its shortest edge, built at
 * build time.
 */
export const launchScreenRoute = (image: (scheme: ColorScheme) => MarkImage) =>
  fileRoute(
    "screen",
    new Map(
      launchScreenVariants().map((variant) => [
        launchScreenFile(variant),
        variant,
      ])
    ),
    ({ pixelHeight, pixelWidth, scheme }) =>
      markImage(
        { height: pixelHeight, width: pixelWidth },
        Math.min(pixelWidth, pixelHeight) * METADATA.LAUNCH.MARK_SHARE,
        image(scheme)
      )
  );
