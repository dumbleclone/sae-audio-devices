import { readFile, writeFile } from "node:fs/promises";
import { MEDIA } from "@/features/media/constants/media";
import {
  type MediaManifest,
  parseMediaManifest,
} from "@/features/media/utils/media-manifest-schema";

/** Objects with their keys A to Z, so a rerun gives the same file. */
const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, sortKeys(item)])
    );
  }
  return value;
};

export const readManifest = async (): Promise<MediaManifest> =>
  parseMediaManifest(JSON.parse(await readFile(MEDIA.MANIFEST_PATH, "utf8")));

/** The manifest's group of that name, added empty when it is new. */
export const groupOf = (manifest: MediaManifest, name: string) => {
  const group = manifest.groups[name] ?? { audio: {}, images: {} };
  manifest.groups[name] = group;
  return group;
};

export const writeManifest = async (manifest: MediaManifest) => {
  await writeFile(
    MEDIA.MANIFEST_PATH,
    `${JSON.stringify(sortKeys(manifest), null, 2)}\n`
  );
};
