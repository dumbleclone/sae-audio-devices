import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { MEDIA } from "@/features/media/constants/media";
import type { MediaManifest } from "@/features/media/utils/media-manifest-schema";
import { inSequence } from "./in-sequence";
import { groupOf } from "./manifest";
import { processImage } from "./process-image";
import { listSources } from "./sources";

/** Removes every AVIF under `dir` that is not in `keep`; audio stays. */
const prune = async (dir: string, keep: ReadonlySet<string>) => {
  const files = await readdir(dir, { recursive: true });
  await Promise.all(
    files
      .filter(
        (file) => file.endsWith(`.${MEDIA.AVIF.EXTENSION}`) && !keep.has(file)
      )
      // `force`: macOS drops a `._` sidecar along with its file.
      .map((file) => rm(join(dir, file), { force: true }))
  );
};

/**
 * Every original image under `inputDir` as AVIF in `outputDir`, returning the
 * manifest that matches. Images of `previous` are replaced and its audio kept.
 * Old AVIF are removed only once every new one is written, so a run that fails
 * leaves the published files as they were.
 */
export const publishImages = async ({
  inputDir,
  outputDir,
  previous,
}: {
  inputDir: string;
  outputDir: string;
  previous: MediaManifest;
}): Promise<MediaManifest> => {
  const sources = await listSources(inputDir, MEDIA.KIND.IMAGE);
  if (sources.length === 0) {
    throw new Error(`No images under ${inputDir}: nothing was published`);
  }
  // Every group starts with the audio it already has, so a group with audio
  // and no images survives the rewrite.
  const next: MediaManifest = {
    groups: Object.fromEntries(
      Object.entries(previous.groups).map(([name, { audio }]) => [
        name,
        { audio, images: {} },
      ])
    ),
  };
  const written = new Set<string>();
  // One original at a time (each encodes its widths in parallel): AVIF is
  // CPU-bound, and a hundred decoded photos at once would not fit in memory.
  await inSequence(sources, async (source) => {
    const { entry, files, key } = await processImage(source, outputDir);
    for (const file of files) {
      written.add(file);
    }
    groupOf(next, source.group).images[key] = entry;
    console.log(`${source.group}/${key}: ${entry.widths.join(", ")}`);
  });
  await prune(outputDir, written);
  return next;
};
