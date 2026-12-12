// @module-tag unit
import sharp from "sharp";
import { keepInside, largestPartOnly, rembgArgs } from "../utils/cutout";

/** A decoded picture's size, and the alpha of the pixel at `x`, `y`. */
const alphaOf = async (picture: Buffer) => {
  const { data, info } = await sharp(picture)
    .raw()
    .toBuffer({ resolveWithObject: true });
  return {
    alphaAt: (x: number, y: number) =>
      data[(y * info.width + x) * info.channels + 3],
    size: [info.width, info.height],
  };
};

describe("rembgArgs", () => {
  it("runs the pinned rembg through uvx", () => {
    expect(rembgArgs("in.jpg", "out.png")).toEqual([
      "--python",
      "3.12",
      "--from",
      "rembg[cli,cpu]==2.0.91",
      "rembg",
      "i",
      "-m",
      "birefnet-general",
      "in.jpg",
      "out.png",
    ]);
  });
});

describe("keepInside", () => {
  it("keeps the canvas and clears everything outside a sloped shape", async () => {
    const input = await sharp({
      create: { background: "#ff0000", channels: 4, height: 50, width: 100 },
    })
      .png()
      .toBuffer();

    const out = await keepInside(input, [
      { x: 0, y: 0 },
      { x: 0, y: 0.2 },
      { x: 1, y: 0.8 },
      { x: 1, y: 0 },
    ]);

    const { alphaAt, size } = await alphaOf(out);
    expect(size).toEqual([100, 50]);
    // The sloped edge is at y 13 for x 10, at y 37 for x 90.
    expect([
      alphaAt(10, 5),
      alphaAt(10, 30),
      alphaAt(90, 30),
      alphaAt(90, 45),
    ]).toEqual([255, 0, 255, 0]);
  });
});

describe("largestPartOnly", () => {
  it("clears loose pieces and shrinks the edge by a pixel", async () => {
    const red = (size: number) => ({
      create: {
        background: "#ff0000",
        channels: 4 as const,
        height: size,
        width: size,
      },
    });
    const input = await sharp({
      create: {
        background: { alpha: 0, b: 0, g: 0, r: 0 },
        channels: 4,
        height: 20,
        width: 40,
      },
    })
      .composite([
        { input: red(10), left: 2, top: 2 },
        { input: red(3), left: 30, top: 10 },
      ])
      .png()
      .toBuffer();

    const out = await largestPartOnly(input);

    const { alphaAt } = await alphaOf(out);
    // The big square runs from x 2 to 11: its outline goes, its inside stays.
    expect([alphaAt(2, 5), alphaAt(3, 5), alphaAt(31, 11)]).toEqual([
      0, 255, 0,
    ]);
  });
});
