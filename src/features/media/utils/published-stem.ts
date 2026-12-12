import { MEDIA } from "@/features/media/constants/media";

/**
 * A photo as a table names it: its Group and its original's stem. `cutout`
 * says it is shown as the cut-out of that original (`pnpm media:cutout`),
 * which is published under the stem and `MEDIA.CUTOUT.SUFFIX`.
 */
export type MediaPhoto = {
  cutout?: true | undefined;
  group: string;
  stem: string;
};

/** The stem the photo is published under: what the manifest and MediaImage know it by. */
export const publishedStem = ({ cutout, stem }: MediaPhoto) =>
  cutout ? `${stem}${MEDIA.CUTOUT.SUFFIX}` : stem;
