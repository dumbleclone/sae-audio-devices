import sharp from "sharp";
import { MEDIA } from "@/features/media/constants/media";

/** A part of a picture, in fractions of its width and height. */
type Box = {
  height: number;
  left: number;
  top: number;
  width: number;
};

/** What `uvx` takes to cut the background off `input` into `output`. */
export const rembgArgs = (input: string, output: string) => [
  "--python",
  MEDIA.CUTOUT.PYTHON,
  "--from",
  MEDIA.CUTOUT.PACKAGE,
  "rembg",
  "i",
  "-m",
  MEDIA.CUTOUT.MODEL,
  input,
  output,
];

/** `box` in the pixels of a picture of that size. */
export const boxPixels = (
  box: Box,
  { height, width }: { height: number; width: number }
) => ({
  height: Math.round(box.height * height),
  left: Math.round(box.left * width),
  top: Math.round(box.top * height),
  width: Math.round(box.width * width),
});

/** A point, in fractions of a picture's width and height. */
type Point = { x: number; y: number };

/** A PNG the size of `input`, transparent everywhere outside `shape`. */
export const keepInside = async (input: Buffer, shape: readonly Point[]) => {
  const { height = 0, width = 0 } = await sharp(input).metadata();
  const points = shape.map(({ x, y }) => `${x * width},${y * height}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${points.join(" ")}"/></svg>`;
  return sharp(input)
    .ensureAlpha()
    .composite([{ blend: "dest-in", input: Buffer.from(svg) }])
    .png()
    .toBuffer();
};

/** Faint haze under this alpha neither joins pieces nor survives. */
const SOLID_ALPHA = 16;

/** The pixels of one connected piece, starting at `seed`, marked in `seen`. */
const pieceFrom = (
  seed: number,
  solid: (pixel: number) => boolean,
  width: number,
  seen: Uint8Array
) => {
  const piece = [seed];
  seen[seed] = 1;
  // The array grows while it is walked: it is the queue and the result.
  for (const pixel of piece) {
    const column = pixel % width;
    const next = [
      column > 0 ? pixel - 1 : -1,
      column < width - 1 ? pixel + 1 : -1,
      pixel - width,
      pixel + width,
    ];
    for (const each of next) {
      if (each >= 0 && each < seen.length && !seen[each] && solid(each)) {
        seen[each] = 1;
        piece.push(each);
      }
    }
  }
  return piece;
};

/**
 * `input` with only its biggest connected piece, its edge shrunk by a pixel: a
 * stand or a bit of floor left floating goes, and so does the light rim the
 * old background leaves on a dark ground.
 */
export const largestPartOnly = async (input: Buffer) => {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { channels, height, width } = info;
  const alphaOf = (pixel: number) => pixel * channels + channels - 1;
  const solid = (pixel: number) => (data[alphaOf(pixel)] ?? 0) > SOLID_ALPHA;
  const seen = new Uint8Array(width * height);
  let largest: number[] = [];
  for (let pixel = 0; pixel < seen.length; pixel += 1) {
    if (!seen[pixel] && solid(pixel)) {
      const piece = pieceFrom(pixel, solid, width, seen);
      if (piece.length > largest.length) {
        largest = piece;
      }
    }
  }
  const alpha = new Uint8Array(width * height);
  for (const pixel of largest) {
    alpha[pixel] = data[alphaOf(pixel)] ?? 0;
  }
  // Past the picture's own border there is nothing to shrink away from.
  const at = (pixel: number, fallback: number) => alpha[pixel] ?? fallback;
  for (let pixel = 0; pixel < alpha.length; pixel += 1) {
    const own = at(pixel, 0);
    const column = pixel % width;
    data[alphaOf(pixel)] = Math.min(
      own,
      column > 0 ? at(pixel - 1, own) : own,
      column < width - 1 ? at(pixel + 1, own) : own,
      at(pixel - width, own),
      at(pixel + width, own)
    );
  }
  return sharp(data, { raw: { channels, height, width } }).png().toBuffer();
};
