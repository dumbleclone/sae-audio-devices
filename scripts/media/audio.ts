import { copyFile, mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { MEDIA } from "@/features/media/constants/media";
import { inSequence } from "./utils/in-sequence";
import { groupOf, readManifest, writeManifest } from "./utils/manifest";
import { hashedKey, listSources } from "./utils/sources";

// `pnpm media:audio [inputDir]`: every original AAC/M4A is copied as it is to
// `MEDIA.PUBLIC.DIR/<group>/audio/<stem>-<hash>.<ext>` and recorded in the
// manifest; commit both afterwards. Storage only: the site has no player yet.
const [inputDir = MEDIA.DEFAULT.INPUT_DIR] = process.argv.slice(2);
const manifest = await readManifest();
await inSequence(
  await listSources(inputDir, MEDIA.KIND.AUDIO),
  async (source) => {
    const key = hashedKey(source, await readFile(source.path));
    const group = groupOf(manifest, source.group);
    const dir = join(MEDIA.PUBLIC.DIR, source.group, MEDIA.KIND.AUDIO);
    await mkdir(dir, { recursive: true });
    await copyFile(source.path, join(dir, `${key}.${source.ext}`));
    group.audio[key] = { ext: source.ext };
  }
);
await writeManifest(manifest);
