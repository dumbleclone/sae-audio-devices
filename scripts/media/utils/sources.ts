import { createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import { extname, join } from "node:path";
import { MEDIA } from "@/features/media/constants/media";
import {
  type AudioExtension,
  audioExtensionSchema,
  type ImageExtension,
  imageExtensionSchema,
  type MediaKind,
} from "@/features/media/constants/media-schema";
import { MACOS } from "@/shared/constants/macos";

/** One original file, with the group and stem its published names are built from. */
export type MediaSource = { group: string; path: string; stem: string } & (
  | { kind: "image"; ext: ImageExtension }
  | { kind: "audio"; ext: AudioExtension }
);

const DIACRITICS = /\p{Diacritic}/gu;
const NOT_SLUG = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;

/**
 * A folder or file name as a URL-safe, lower-case slug.
 * @internal
 */
export const slugify = (name: string) =>
  name
    .normalize("NFKD")
    .replace(DIACRITICS, "")
    .toLowerCase()
    .replace(NOT_SLUG, "-")
    .replace(EDGE_DASHES, "");

/**
 * The start of the bytes' SHA-256: new content, new name.
 * @internal
 */
export const contentHash = (bytes: Uint8Array) =>
  createHash("sha256")
    .update(bytes)
    .digest("hex")
    .slice(0, MEDIA.LIMIT.HASH_CHARS);

/** A published file's name without its extension: stem, then content hash. */
export const hashedKey = ({ stem }: MediaSource, bytes: Uint8Array) =>
  `${stem}-${contentHash(bytes)}`;

/** The fixed widths up to the original's, plus the original when narrower. */
export const planWidths = (originalWidth: number): number[] => {
  const widest = Math.min(originalWidth, Math.max(...MEDIA.SIZE.WIDTHS_PX));
  return [...MEDIA.SIZE.WIDTHS_PX.filter((width) => width < widest), widest];
};

const toSource = (
  folder: string,
  dir: string,
  name: string,
  kind: MediaKind
): MediaSource | undefined => {
  if (name.startsWith(MACOS.SIDECAR.PREFIX)) {
    return;
  }
  const extension = extname(name);
  const ext = extension.slice(1).toLowerCase();
  const base = {
    group: folder === "" ? MEDIA.GROUP.MISC : slugify(folder),
    path: join(dir, name),
    stem: slugify(name.slice(0, -extension.length)),
  };
  if (kind === MEDIA.KIND.IMAGE) {
    const parsed = imageExtensionSchema.safeParse(ext);
    return parsed.success ? { ...base, ext: parsed.data, kind } : undefined;
  }
  const parsed = audioExtensionSchema.safeParse(ext);
  return parsed.success ? { ...base, ext: parsed.data, kind } : undefined;
};

/**
 * The originals of one kind: each top-level folder is a group (a Model), and
 * files at the root go to `MEDIA.GROUP.MISC`. One level deep only.
 */
export const listSources = async <K extends MediaKind>(
  root: string,
  kind: K
): Promise<Extract<MediaSource, { kind: K }>[]> => {
  const entries = await readdir(root, { withFileTypes: true });
  const folders = entries.filter(
    (entry) =>
      entry.isDirectory() && !entry.name.startsWith(MACOS.SIDECAR.PREFIX)
  );
  const nested = await Promise.all(
    folders.map(async ({ name: folder }) => {
      const dir = join(root, folder);
      const files = await readdir(dir, { withFileTypes: true });
      return files
        .filter((file) => file.isFile())
        .map(({ name }) => toSource(folder, dir, name, kind));
    })
  );
  const loose = entries
    .filter((entry) => entry.isFile())
    .map(({ name }) => toSource("", root, name, kind));
  return [...nested.flat(), ...loose].filter(
    (source): source is Extract<MediaSource, { kind: K }> =>
      source?.kind === kind
  );
};
