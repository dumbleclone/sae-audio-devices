import { iconImage } from "@/features/image/utils/site-images";
import { METADATA } from "@/features/metadata/constants/metadata";
import { fileRoute } from "@/features/metadata/utils/file-route";

// The folder METADATA.PATH.MANIFEST_ICON names: the manifest's PNGs, each
// built at build time (allonfire's AOFManifestIconRoute).
export const { GET, generateStaticParams } = fileRoute(
  "icon",
  new Map(
    Object.values(METADATA.ICON.MANIFEST).map((icon) => [icon.file, icon])
  ),
  iconImage
);
