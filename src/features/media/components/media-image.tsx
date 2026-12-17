import Image, { type ImageProps } from "next/image";
import { resolveMediaImage } from "@/features/media/utils/media-entry";

/** next/image's loading knobs; `lcp` sets them, so callers cannot disagree. */
type LoadingProps = "fetchPriority" | "loading" | "preload" | "priority";

/** What MediaImage sets itself, from the manifest. */
type StoredProps =
  | "blurDataURL"
  | "fill"
  | "height"
  | "loader"
  | "placeholder"
  | "src"
  | "width";

type MediaImageProps = Omit<ImageProps, LoadingProps | StoredProps> & {
  /**
   * A picture with a clear ground (a cut-out, a hero layer): no placeholder
   * while it loads, since the blur would show as a box behind the picture.
   * Whether `stem` is a cut-out's is the table's to say (`publishedStem`).
   */
  cutout?: boolean;
  /** Above the fold but not the page's `lcp`: fetched without waiting. */
  eager?: boolean;
  group: string;
  /** Required: without it the browser assumes the image fills the viewport. */
  sizes: string;
  /** The photo's original file name, without its extension. */
  stem: string;
  /**
   * The page's Largest Contentful Paint image: fetched first and never lazy.
   * At most one per page.
   */
  lcp?: boolean;
};

/**
 * allonfire's AOFImage and AOFStorageImage for the site's pre-sized AVIF:
 * the real size from the manifest (no layout shift), its blur until the
 * picture loads, lazy unless it is the page's `lcp` or `eager`. A photo the
 * manifest lacks throws, so a page that names it fails the build.
 */
export const MediaImage = ({
  cutout = false,
  eager = false,
  group,
  lcp = false,
  stem,
  ...props
}: MediaImageProps) => {
  const { blurDataUrl, height, src, width } = resolveMediaImage(group, stem);
  return (
    <Image
      {...props}
      blurDataURL={blurDataUrl}
      data-slot="image"
      fetchPriority={lcp ? "high" : "auto"}
      height={height}
      loading={lcp || eager ? "eager" : "lazy"}
      placeholder={cutout ? "empty" : "blur"}
      src={src}
      width={width}
    />
  );
};
