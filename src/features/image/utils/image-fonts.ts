import { readFile } from "node:fs/promises";
import { METADATA } from "@/features/metadata/constants/metadata";

/** A face as `ImageResponse` takes it. */
type ImageFont = {
  data: ArrayBuffer;
  name: string;
  style: "normal";
  weight: 400;
};

/**
 * The file's bytes in their own buffer: a Node Buffer can be a view into a
 * shared pool (allonfire's `readImageFontFile`).
 */
const readFontFile = async (url: URL): Promise<ArrayBuffer> => {
  const file = await readFile(url);
  const copy = new ArrayBuffer(file.byteLength);
  new Uint8Array(copy).set(file);
  return copy;
};

/**
 * The faces every generated image draws with, as `.woff` (Satori reads no
 * `.woff2`), copied from Fontsource's latin subset. Each `new URL` is written
 * out so the bundler traces the file. Every image is built once at build
 * time, so the read needs no cache (allonfire's `"use cache"` is for Cache
 * Components, which this site leaves off).
 */
export const imageFonts = async (): Promise<ImageFont[]> => {
  const [heading, text] = await Promise.all([
    readFontFile(new URL("../fonts/russo-one-400.woff", import.meta.url)),
    readFontFile(new URL("../fonts/poppins-400.woff", import.meta.url)),
  ]);
  return [
    {
      data: heading,
      name: METADATA.IMAGE_FONT.HEADING,
      style: "normal",
      weight: 400,
    },
    {
      data: text,
      name: METADATA.IMAGE_FONT.TEXT,
      style: "normal",
      weight: 400,
    },
  ];
};
