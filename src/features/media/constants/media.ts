// Relative: the Vitest and Next configs import this file, and Node resolves
// no `@/` alias there.
import { UNIT } from "../../../shared/constants/units";

/** The two kinds of media the scripts handle. */
const KIND = { AUDIO: "audio", IMAGE: "image" } as const;

/** Where the site serves its media from, on its own domain. */
const URL_PATH = "/media";

/**
 * The media pipeline (docs/adr/0001): originals under `DEFAULT.INPUT_DIR`,
 * pre-sized AVIF and audio committed under `PUBLIC.DIR` with hashed names and
 * served as Workers static assets, and the committed manifest that lists what
 * exists.
 */
export const MEDIA = {
  /**
   * allonfire's `IMAGE.FORMAT.QUALITY`: AVIF 64 looks like JPEG 80, at
   * roughly a third of WebP 90's size.
   */
  AVIF: { EXTENSION: "avif", QUALITY: 64 },
  /**
   * allonfire's `IMAGE.BLUR`: what next/image shows while a picture loads, a
   * tiny WebP as a data URL in the manifest.
   */
  BLUR: {
    /** What every blur's data URL starts with. */
    DATA_URL_PREFIX: "data:image/webp;base64,",
    QUALITY: 50,
    /** Next recommends a placeholder of 10px or less; 16px keeps a little shape. */
    WIDTH: 16,
  },
  /** A hashed name never changes content, so every cache keeps it a year. */
  CACHE: {
    CONTROL: `public, max-age=${UNIT.DAYS_PER_YEAR * UNIT.SECONDS_PER_DAY}, immutable`,
  },
  /**
   * Backgrounds removed on the Mac by rembg, run through `uvx`: nothing is
   * uploaded and nothing is added to package.json. A cut-out is a new
   * original, named `<stem><SUFFIX>`, beside its photo.
   */
  CUTOUT: {
    MODEL: "birefnet-general",
    PACKAGE: "rembg[cli,cpu]==2.0.91",
    PYTHON: "3.12",
    SUFFIX: "-cutout",
  },
  DEFAULT: {
    /** Sergio's originals: on disk, never committed (.gitignore). */
    INPUT_DIR: "assets-sergio",
  },
  /** Lower-case keys, as a source's `kind` reads them. */
  EXTENSION: {
    audio: ["aac", "m4a"],
    image: ["jpeg", "jpg", "png"],
  },
  FOLDER: {
    /** Not read by `media:images`: one folder deeper than it looks. */
    UNPUBLISHED: "unpublished",
  },
  /** Files at the input root, outside any Model folder. */
  GROUP: { MISC: "misc" },
  KIND,
  LIMIT: {
    /** Characters of the content hash a file name carries. */
    HASH_CHARS: 8,
    /** sharp refuses a bigger picture before decoding it (allonfire's input limit). */
    INPUT_PIXELS: 100 * UNIT.PIXELS_PER_MEGAPIXEL,
  },
  MANIFEST_PATH: "src/features/media/constants/media-manifest.json",
  /**
   * The generated files, committed: Next copies `public/` into the Worker's
   * static assets, which Cloudflare serves free and without a request limit.
   */
  PUBLIC: { DIR: `public${URL_PATH}`, URL: URL_PATH },
  SIZE: {
    /** The width a YouTube video's thumbnail is shown at. */
    THUMBNAIL_PX: 960,
    /** Every image is cut at these widths, never wider than its original. */
    WIDTHS_PX: [480, 960, 1440, 1920],
  },
  /** What separates an image's key from its widest width in a loader `src`. */
  SRC: { MAX_WIDTH_MARK: ":" },
} as const;
