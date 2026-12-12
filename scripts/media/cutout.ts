import { execFile } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { HERO } from "@/features/hero/constants/hero";
import { MEDIA } from "@/features/media/constants/media";
import type { MediaPhoto } from "@/features/media/utils/published-stem";
import {
  boxPixels,
  keepInside,
  largestPartOnly,
  rembgArgs,
} from "./utils/cutout";
import { inSequence } from "./utils/in-sequence";

// `pnpm media:cutout [inputDir]`: the hero's layers that come from the master
// photo, and a cut-out of each Model's photos and of the hero's gear, written
// beside the originals.
// An output that exists is left alone. `pnpm media:images` publishes them.
const [inputDir = MEDIA.DEFAULT.INPUT_DIR] = process.argv.slice(2);
const run = promisify(execFile);

const exists = (path: string) =>
  access(path).then(
    () => true,
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") {
        return false;
      }
      throw error;
    }
  );

/**
 * Written aside, then renamed: an interrupted run leaves no half-made file for
 * the next one to take as done.
 */
const save = async (path: string, picture: Buffer) => {
  await writeFile(`${path}.part`, picture);
  await rename(`${path}.part`, path);
};

/** rembg ignores EXIF orientation, so it is baked in before the cut. */
const cut = async (picture: Buffer, output: string) => {
  const dir = await mkdtemp(join(tmpdir(), "sae-cutout-"));
  try {
    const upright = join(dir, "in.png");
    const bare = join(dir, "out.png");
    await writeFile(upright, await sharp(picture).rotate().png().toBuffer());
    await run("uvx", rembgArgs(upright, bare));
    await save(output, await largestPartOnly(await readFile(bare)));
    console.log(output);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
};

const photo = join(inputDir, HERO.GROUP, HERO.MASTER.SOURCE);
const { UNPUBLISHED } = MEDIA.FOLDER;
const unpublished = join(inputDir, HERO.GROUP, UNPUBLISHED);

/** `picture`, upright, cropped to the amplifier. */
const toCanvas = async (picture: string) => {
  const upright = await sharp(picture).rotate().png().toBuffer();
  return sharp(upright)
    .extract(boxPixels(HERO.MASTER.BOX, await sharp(upright).metadata()))
    .png()
    .toBuffer();
};

await mkdir(unpublished, { recursive: true });
await save(join(unpublished, `${HERO.MASTER.STEM}.png`), await toCanvas(photo));

const layerPath = (stem: string) => join(inputDir, HERO.GROUP, `${stem}.png`);
const { LAYER, OPERATION } = HERO;

// The whole photo is cut, then cropped: rembg takes the grille for background
// when the amplifier fills the frame.
const head = layerPath(LAYER.HEAD.STEM);
if (!(await exists(head))) {
  const whole = join(unpublished, `${LAYER.HEAD.STEM}-whole.png`);
  await cut(await readFile(photo), whole);
  await save(
    head,
    await keepInside(await toCanvas(whole), HERO.MASTER.OUTLINE)
  );
}

// The masks cut from the head, so none keeps a bit of the wall behind it.
await inSequence(Object.values(LAYER), async (layer) => {
  const output = layerPath(layer.STEM);
  if (layer.OPERATION !== OPERATION.MASK || (await exists(output))) {
    return;
  }
  await save(output, await keepInside(await readFile(head), layer.SHAPE));
  console.log(output);
});

/** The original of a photo, published or set aside. */
const originalOf = async (group: string, stem: string) => {
  const paths = ["", UNPUBLISHED].flatMap((folder) =>
    MEDIA.EXTENSION.image.map((extension) =>
      join(inputDir, group, folder, `${stem}.${extension}`)
    )
  );
  const found = await Promise.all(paths.map(exists));
  const path = paths[found.indexOf(true)];
  if (path === undefined) {
    throw new Error(`No original ${group}/${stem} under ${inputDir}`);
  }
  return path;
};

/** The Models' photos, the hero's gear and the cards' second photos. */
const named: MediaPhoto[] = [
  ...Object.values(CATALOG.MODEL).flatMap(({ front, gallery }) => [
    front,
    ...gallery,
  ]),
  ...HERO.PEERS,
  ...Object.entries(CATALOG.CARD_PHOTOS).map(([group, stem]) => ({
    cutout: true as const,
    group,
    stem,
  })),
];
const photos = named.filter(({ cutout }) => cutout);
await inSequence(photos, async ({ group, stem }) => {
  const output = join(inputDir, group, `${stem}${MEDIA.CUTOUT.SUFFIX}.png`);
  if (!(await exists(output))) {
    await cut(await readFile(await originalOf(group, stem)), output);
  }
});
