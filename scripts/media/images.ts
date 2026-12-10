import { MEDIA } from "@/features/media/constants/media";
import { readManifest, writeManifest } from "./utils/manifest";
import { publishImages } from "./utils/publish-images";

// `pnpm media:images [inputDir]`: every original image as AVIF in
// `MEDIA.PUBLIC.DIR`, and the manifest rewritten to match. A removed photo
// leaves nothing behind; commit both afterwards.
const [inputDir = MEDIA.DEFAULT.INPUT_DIR] = process.argv.slice(2);
await writeManifest(
  await publishImages({
    inputDir,
    outputDir: MEDIA.PUBLIC.DIR,
    previous: await readManifest(),
  })
);
