// @module-tag unit
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { publishImages } from "../utils/publish-images";

const OLD = join("rocker", "old-11111111-480.avif");
const TAKE = join("rocker", "audio", "take-22222222.m4a");
const PHOTO = /^rocker\/photo-[0-9a-f]{8}-32\.avif$/;
const AUDIO = { "take-22222222": { ext: "m4a" as const } };
const previous = { groups: { rocker: { audio: AUDIO, images: {} } } };

describe("publishImages", () => {
  let tmp = "";
  let inputDir = "";
  let outputDir = "";

  const published = async () =>
    (await readdir(outputDir, { recursive: true })).filter((file) =>
      file.includes(".")
    );

  beforeEach(async () => {
    tmp = await mkdtemp(join(tmpdir(), "sae-publish-"));
    inputDir = join(tmp, "in");
    outputDir = join(tmp, "out");
    await mkdir(join(outputDir, "rocker", "audio"), { recursive: true });
    await writeFile(join(outputDir, OLD), "");
    await writeFile(join(outputDir, TAKE), "");
  });

  afterEach(() => rm(tmp, { force: true, recursive: true }));

  it("removes nothing when the input folder is missing or empty", async () => {
    const run = () => publishImages({ inputDir, outputDir, previous });

    await expect(run()).rejects.toThrow("ENOENT");
    await mkdir(inputDir);
    await expect(run()).rejects.toThrow("No images");

    expect(await published()).toEqual(expect.arrayContaining([OLD, TAKE]));
  });

  it("removes nothing when a photo cannot be read", async () => {
    await mkdir(join(inputDir, "rocker"), { recursive: true });
    await writeFile(join(inputDir, "rocker", "broken.jpg"), "not a picture");

    await expect(
      publishImages({ inputDir, outputDir, previous })
    ).rejects.toThrow();

    expect(await published()).toEqual(expect.arrayContaining([OLD, TAKE]));
  });

  it("replaces the old AVIF with the new ones and keeps the audio", async () => {
    await mkdir(join(inputDir, "rocker"), { recursive: true });
    await sharp({
      create: { background: "#b8322b", channels: 3, height: 32, width: 32 },
    })
      .jpeg()
      .toFile(join(inputDir, "rocker", "photo.jpg"));

    const next = await publishImages({ inputDir, outputDir, previous });

    const files = await published();
    expect(files).toHaveLength(2);
    expect(files).toEqual(
      expect.arrayContaining([TAKE, expect.stringMatching(PHOTO)])
    );
    expect(next.groups.rocker?.audio).toEqual(AUDIO);
    expect(Object.keys(next.groups.rocker?.images ?? {})).toHaveLength(1);
  });
});
