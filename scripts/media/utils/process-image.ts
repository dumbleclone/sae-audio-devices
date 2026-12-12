import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { MEDIA } from "@/features/media/constants/media";
import type { MediaImageEntry } from "@/features/media/utils/media-manifest-schema";
import { hashedKey, type MediaSource, planWidths } from "./sources";

/**
 * allonfire's SHARP_OPTIONS: a cut-off file fails instead of saving grey
 * rows, and a huge picture is refused before it is decoded.
 */
const SHARP_OPTIONS = {
  failOn: "truncated",
  limitInputPixels: MEDIA.LIMIT.INPUT_PIXELS,
} as const;

/** allonfire's `blurDataUrlOf`: the tiny WebP next/image shows while loading. */
const blurDataUrlOf = async (bytes: Buffer) => {
  const blur = await sharp(bytes, SHARP_OPTIONS)
    .rotate()
    .resize({ width: MEDIA.BLUR.WIDTH })
    .webp({ quality: MEDIA.BLUR.QUALITY })
    .toBuffer();
  return `${MEDIA.BLUR.DATA_URL_PREFIX}${blur.toString("base64")}`;
};

/**
 * One original as AVIF at each planned width, under `<group>/<key>-<w>.avif`
 * in `outputDir`. `key` is the stem plus the original's content hash, so a
 * replaced photo gets new names and no cache serves the old one. Upright from
 * EXIF (`.rotate()`); sharp writes no metadata, so GPS and camera data stay
 * out of the published files. `files` lists what was written, relative to
 * `outputDir`.
 */
export const processImage = async (
  source: MediaSource,
  outputDir: string
): Promise<{ key: string; entry: MediaImageEntry; files: string[] }> => {
  const bytes = await readFile(source.path);
  const key = hashedKey(source, bytes);
  const { autoOrient } = await sharp(bytes, SHARP_OPTIONS).metadata();
  const widths = planWidths(autoOrient.width);
  await mkdir(join(outputDir, source.group), { recursive: true });
  const files = await Promise.all(
    widths.map(async (width) => {
      const file = join(
        source.group,
        `${key}-${width}.${MEDIA.AVIF.EXTENSION}`
      );
      await sharp(bytes, SHARP_OPTIONS)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .avif({ quality: MEDIA.AVIF.QUALITY })
        .toFile(join(outputDir, file));
      return file;
    })
  );
  return {
    entry: {
      blurDataUrl: await blurDataUrlOf(bytes),
      height: autoOrient.height,
      maxWidth: widths.at(-1) ?? autoOrient.width,
      width: autoOrient.width,
      widths,
    },
    files,
    key,
  };
};
