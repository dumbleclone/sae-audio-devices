import MANIFEST from "@/features/media/constants/media-manifest.json" with {
  type: "json",
};
import {
  type MediaImageEntry,
  parseMediaManifest,
} from "@/features/media/utils/media-manifest-schema";

/** Checked once per build: a broken manifest fails the build, not a page. */
const manifest = parseMediaManifest(MANIFEST);

/**
 * One image's manifest entry. A key the manifest lacks throws, so a page that
 * names a missing photo fails the build. Server only: the manifest never
 * reaches the browser's bundle.
 */
export const mediaImageEntry = (
  group: string,
  imageKey: string
): MediaImageEntry => {
  const entry = manifest.groups[group]?.images[imageKey];
  if (entry === undefined) {
    throw new Error(`No image ${group}/${imageKey} in the media manifest`);
  }
  return entry;
};
