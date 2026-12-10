// @module-tag unit
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MEDIA } from "@/features/media/constants/media";
import {
  contentHash,
  listSources,
  planWidths,
  slugify,
} from "../utils/sources";

const HEX8 = /^[0-9a-f]{8}$/;

describe("media sources", () => {
  let tmp = "";

  beforeEach(async () => {
    tmp = await mkdtemp(join(tmpdir(), "sae-media-"));
  });

  afterEach(async () => {
    await rm(tmp, { force: true, recursive: true });
  });

  it("slugs folder and file names", () => {
    expect(slugify("BLUE DELUXE")).toBe("blue-deluxe");
    expect(slugify("2x12")).toBe("2x12");
    expect(slugify("CAB 2x12 G12-65 open back (3)")).toBe(
      "cab-2x12-g12-65-open-back-3"
    );
    expect(slugify("IMG_1324")).toBe("img-1324");
    expect(slugify("Più Volume")).toBe("piu-volume");
  });

  it("hashes bytes to 8 hex characters, stable per content", () => {
    const bytes = new Uint8Array([1, 2, 3]);
    expect(contentHash(bytes)).toMatch(HEX8);
    expect(contentHash(bytes)).toBe(contentHash(new Uint8Array([1, 2, 3])));
    expect(contentHash(bytes)).not.toBe(contentHash(new Uint8Array([3, 2, 1])));
  });

  it("plans fixed widths without upscaling, adding the original when narrower", () => {
    expect(planWidths(4032)).toEqual([480, 960, 1440, 1920]);
    expect(planWidths(1920)).toEqual([480, 960, 1440, 1920]);
    expect(planWidths(1200)).toEqual([480, 960, 1200]);
    expect(planWidths(696)).toEqual([480, 696]);
    expect(planWidths(400)).toEqual([400]);
  });

  it("lists images per Model folder and loose root images as misc, skipping sidecars and non-images", async () => {
    await mkdir(join(tmp, "BLUE DELUXE"));
    await Promise.all(
      [
        join("BLUE DELUXE", "IMG_1.JPG"),
        join("BLUE DELUXE", "._IMG_1.JPG"),
        join("BLUE DELUXE", "take.m4a"),
        "loose.jpg",
        "brief.md",
        "logo.pdf",
      ].map((file) => writeFile(join(tmp, file), "x"))
    );
    const images = await listSources(tmp, MEDIA.KIND.IMAGE);
    expect(images.map(({ group, stem }) => `${group}/${stem}`)).toEqual([
      "blue-deluxe/img-1",
      `${MEDIA.GROUP.MISC}/loose`,
    ]);
    expect(images.find(({ stem }) => stem === "img-1")).toMatchObject({
      ext: "jpg",
      kind: MEDIA.KIND.IMAGE,
      path: join(tmp, "BLUE DELUXE", "IMG_1.JPG"),
    });
    const audio = await listSources(tmp, MEDIA.KIND.AUDIO);
    expect(audio).toEqual([
      {
        ext: "m4a",
        group: "blue-deluxe",
        kind: MEDIA.KIND.AUDIO,
        path: join(tmp, "BLUE DELUXE", "take.m4a"),
        stem: "take",
      },
    ]);
  });
});
