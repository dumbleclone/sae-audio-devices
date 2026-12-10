import { MEDIA } from "@/features/media/constants/media";

/**
 * The `src` MediaImage hands next/image: `<group>/<key>:<maxWidth>`. The
 * loader reads the widest width from it, so it never needs the manifest.
 */
export const mediaSrc = (group: string, key: string, maxWidth: number) =>
  `${group}/${key}${MEDIA.SRC.MAX_WIDTH_MARK}${maxWidth}`;
