import { type MarkImage, markImage } from "./mark-image";

/**
 * allonfire's AOFIconImage: a square icon PNG (`METADATA.ICON`), the mark
 * centred at its inset on an opaque ground.
 */
export const iconImage = (
  { edge, inset }: { edge: number; inset: number },
  image: MarkImage
) => markImage({ height: edge, width: edge }, edge * inset, image);
