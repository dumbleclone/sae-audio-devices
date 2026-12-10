import Image, { type ImageProps } from "next/image";
import { mediaImageEntry } from "@/features/media/utils/media-entry";
import { mediaSrc } from "@/features/media/utils/media-src";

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

export type MediaImageProps = Omit<ImageProps, LoadingProps | StoredProps> & {
  group: string;
  imageKey: string;
  /** Required: without it the browser assumes the image fills the viewport. */
  sizes: string;
  /**
   * The page's Largest Contentful Paint image: fetched first and never lazy.
   * At most one per page.
   */
  lcp?: boolean;
};

/**
 * allonfire's AOFImage and AOFStorageImage for the site's pre-sized AVIF:
 * the real size from the manifest (no layout shift), its blur until the
 * picture loads, lazy unless it is the page's `lcp`. A key the manifest lacks
 * throws, so a page that names a missing photo fails the build.
 */
export const MediaImage = ({
  group,
  imageKey,
  lcp = false,
  ...props
}: MediaImageProps) => {
  const entry = mediaImageEntry(group, imageKey);
  return (
    <Image
      {...props}
      blurDataURL={entry.blurDataUrl}
      data-slot="image"
      fetchPriority={lcp ? "high" : "auto"}
      height={entry.height}
      loading={lcp ? "eager" : "lazy"}
      placeholder="blur"
      src={mediaSrc(group, imageKey, entry.maxWidth)}
      width={entry.width}
    />
  );
};
