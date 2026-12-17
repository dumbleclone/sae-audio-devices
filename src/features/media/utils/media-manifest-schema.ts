import { z } from "zod";
import { MEDIA } from "@/features/media/constants/media";
import { audioExtensionSchema } from "@/features/media/constants/media-schema";

const imageEntrySchema = z.object({
  /** `MEDIA.BLUR.DATA_URL_PREFIX` and a tiny WebP, for next/image's `blurDataURL`. */
  blurDataUrl: z.string().startsWith(MEDIA.BLUR.DATA_URL_PREFIX),
  height: z.int().positive(),
  /** The widest file cut, what the loader never asks beyond. */
  maxWidth: z.int().positive(),
  width: z.int().positive(),
  widths: z.array(z.int().positive()).nonempty(),
});

const audioEntrySchema = z.object({
  ext: audioExtensionSchema,
});

const groupSchema = z.object({
  audio: z.record(z.string(), audioEntrySchema),
  images: z.record(z.string(), imageEntrySchema),
});

const mediaManifestSchema = z.object({
  groups: z.record(z.string(), groupSchema),
});

export type MediaImageEntry = z.infer<typeof imageEntrySchema>;
export type MediaManifest = z.infer<typeof mediaManifestSchema>;

/** The committed manifest, checked: the scripts read it before rewriting it. */
export const parseMediaManifest = (value: unknown): MediaManifest =>
  mediaManifestSchema.parse(value);
