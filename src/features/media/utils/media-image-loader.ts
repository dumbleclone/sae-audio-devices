import type { ImageLoaderProps } from "next/image";
import { MEDIA } from "@/features/media/constants/media";

/**
 * next/image's loader for the site's pre-sized AVIF (docs/adr/0001): the
 * width asked for, snapped up to the next fixed width and capped at the
 * image's own widest, which `pnpm media:images` always writes. No
 * transformation runs anywhere: every URL is a static file of the site.
 */
const mediaImageLoader = ({ src, width }: ImageLoaderProps) => {
  const [path, maxWidth] = src.split(MEDIA.SRC.MAX_WIDTH_MARK);
  const widest = Number(maxWidth);
  if (path === undefined || !Number.isInteger(widest) || widest <= 0) {
    throw new Error(`media image src without its widest width: ${src}`);
  }
  const snapped =
    MEDIA.SIZE.WIDTHS_PX.find((each) => each >= width) ??
    Math.max(...MEDIA.SIZE.WIDTHS_PX);
  return `${MEDIA.PUBLIC.URL}/${path}-${Math.min(snapped, widest)}.${MEDIA.AVIF.EXTENSION}`;
};

export default mediaImageLoader;
