import { MEDIA } from "@/features/media/constants/media";
import MANIFEST from "@/features/media/constants/media-manifest.json" with {
  type: "json",
};
import {
  type MediaImageEntry,
  parseMediaManifest,
} from "@/features/media/utils/media-manifest-schema";
import { mediaSrc } from "@/features/media/utils/media-src";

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

/**
 * The one key a photo's stem has: the stem, a dash and its content hash
 * (scripts/media). `undefined` when the photo is not published.
 */
export const findMediaImageKey = (
  group: string,
  stem: string
): string | undefined => {
  const keys = Object.keys(manifest.groups[group]?.images ?? {}).filter(
    (key) => key.slice(0, -(MEDIA.LIMIT.HASH_CHARS + 1)) === stem
  );
  if (keys.length > 1) {
    throw new Error(`Several images ${group}/${stem} in the media manifest`);
  }
  return keys[0];
};

/**
 * `findMediaImageKey`, for a photo a page cannot do without: it throws, so the
 * build fails.
 */
const mediaImageKey = (group: string, stem: string): string => {
  const key = findMediaImageKey(group, stem);
  if (key === undefined) {
    throw new Error(`No image ${group}/${stem} in the media manifest`);
  }
  return key;
};

/**
 * Everything a renderer needs of one photo, from its Group and stem: the real
 * size and blur from the manifest and the `src` the loader reads. A photo the
 * manifest lacks throws, so a page that names it fails the build. Server only.
 */
export const resolveMediaImage = (group: string, stem: string) => {
  const key = mediaImageKey(group, stem);
  const { blurDataUrl, height, maxWidth, width } = mediaImageEntry(group, key);
  return {
    blurDataUrl,
    height,
    src: mediaSrc(group, key, maxWidth),
    width,
  };
};
