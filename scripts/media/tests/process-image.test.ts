// @module-tag unit
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { MEDIA } from "@/features/media/constants/media";
import { processImage } from "../utils/process-image";
import type { MediaSource } from "../utils/sources";

const KEY = /^photo-[0-9a-f]{8}$/;
const WIDTH = 1200;
const HEIGHT = 800;

describe("processImage", () => {
  let tmp = "";

  beforeEach(async () => {
    tmp = await mkdtemp(join(tmpdir(), "sae-image-"));
  });

  afterEach(async () => {
    await rm(tmp, { force: true, recursive: true });
  });

  it("cuts an AVIF per planned width under a hashed key", async () => {
    const dir = join(tmp, "Model A");
    await mkdir(dir);
    const path = join(dir, "photo.jpg");
    await sharp({
      create: {
        background: "#b8322b",
        channels: 3,
        height: HEIGHT,
        width: WIDTH,
      },
    })
      .jpeg()
      .toFile(path);
    const source: MediaSource = {
      ext: "jpg",
      group: "model-a",
      kind: MEDIA.KIND.IMAGE,
      path,
      stem: "photo",
    };
    const out = join(tmp, "out");

    const { key, entry } = await processImage(source, out);

    expect(key).toMatch(KEY);
    expect(entry.blurDataUrl.startsWith(MEDIA.BLUR.DATA_URL_PREFIX)).toBe(true);
    expect(entry).toEqual({
      blurDataUrl: entry.blurDataUrl,
      height: HEIGHT,
      maxWidth: WIDTH,
      width: WIDTH,
      widths: [480, 960, WIDTH],
    });
    const files = await Promise.all(
      entry.widths.map((width) =>
        sharp(join(out, source.group, `${key}-${width}.avif`)).metadata()
      )
    );
    // sharp reports AVIF as its HEIF container with AV1 compression.
    expect(
      files.map(({ compression, format, width }) => ({
        compression,
        format,
        width,
      }))
    ).toEqual(
      entry.widths.map((width) => ({
        compression: "av1",
        format: "heif",
        width,
      }))
    );
  });
});
