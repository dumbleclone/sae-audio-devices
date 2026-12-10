import { METADATA } from "@/features/metadata/constants/metadata";
import type {
  ColorScheme,
  LaunchDevice,
  LaunchOrientation,
} from "@/features/metadata/constants/metadata-schema";
import { colorSchemeMedia } from "@/features/metadata/utils/color-scheme-media";

export type LaunchScreenVariant = LaunchDevice & {
  orientation: LaunchOrientation;
  scheme: ColorScheme;
  pixelWidth: number;
  pixelHeight: number;
};

const SCHEMES = Object.values(METADATA.COLOR_SCHEME);
const ORIENTATIONS = Object.values(METADATA.LAUNCH.ORIENTATION);

/** Each device in both orientations and both schemes, in pixels. */
export const launchScreenVariants = (
  devices: readonly LaunchDevice[] = METADATA.LAUNCH.DEVICES
): LaunchScreenVariant[] =>
  devices.flatMap((device) =>
    ORIENTATIONS.flatMap((orientation) =>
      SCHEMES.map((scheme) => {
        const portrait = orientation === METADATA.LAUNCH.ORIENTATION.PORTRAIT;
        return {
          ...device,
          orientation,
          pixelHeight: (portrait ? device.height : device.width) * device.ratio,
          pixelWidth: (portrait ? device.width : device.height) * device.ratio,
          scheme,
        };
      })
    )
  );

/** The PNG's file name: its pixel size (orientation follows) and scheme. */
export const launchScreenFile = ({
  pixelHeight,
  pixelWidth,
  scheme,
}: LaunchScreenVariant) => `${pixelWidth}x${pixelHeight}-${scheme}.png`;

/**
 * allonfire's AOFLaunchScreenLinks: `appleWebApp.startupImage` entries. iOS
 * reports `device-width` as the portrait width in both orientations, so it is
 * never swapped. iOS keeps the screen it picked at install: a later theme
 * change shows the old one.
 */
export const launchScreenLinks = () =>
  launchScreenVariants().map((variant) => ({
    media: `(device-width: ${variant.width}px) and (device-height: ${variant.height}px) and (-webkit-device-pixel-ratio: ${variant.ratio}) and (orientation: ${variant.orientation}) and ${colorSchemeMedia(variant.scheme)}`,
    url: `${METADATA.PATH.LAUNCH_SCREEN}/${launchScreenFile(variant)}`,
  }));
