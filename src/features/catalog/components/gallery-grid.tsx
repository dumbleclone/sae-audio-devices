"use client";

import Image from "next/image";
import { type MouseEvent, useCallback, useRef, useState } from "react";
import { Lightbox, type LightboxProps } from "@/shared/components/lightbox";

type GalleryPhoto = {
  alt: string;
  blurDataURL: string;
  height: number;
  src: string;
  width: number;
};

/**
 * How many grid rows a photo's tile spans: its height beside its width, in
 * 40ths of a column (the grid's row, below). Laura's `tileSpan`.
 */
const tileSpan = ({ height, width }: GalleryPhoto) =>
  Math.max(1, Math.round((height / width) * 40));

/**
 * Laura's masonry: each tile spans rows by its photo's ratio, so photos of any
 * shape pack without cropping and still read left to right. A press on one
 * opens it full screen.
 */
export const GalleryGrid = ({
  labels,
  name,
  photos,
  sizes,
}: {
  labels: LightboxProps["labels"];
  /** The Model's, over the open photo. */
  name: string;
  photos: GalleryPhoto[];
  sizes: string;
}) => {
  const [index, setIndex] = useState<number | null>(null);
  // Safari focuses no button on a click: the opener is remembered by hand.
  const opener = useRef<HTMLButtonElement>(null);
  const current = index === null ? undefined : photos[index];
  const open = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    setIndex(Number(event.currentTarget.dataset.index));
  }, []);
  const change = useCallback((next: number | null) => {
    setIndex(next);
    if (next === null) {
      // After the library has let the page go.
      requestAnimationFrame(() => opener.current?.focus());
    }
  }, []);
  // The slide is the container: the picture is as wide as it, or as its height
  // allows at the photo's ratio (Laura's PreviewPicture).
  const renderSlide = useCallback(
    (at: number) => {
      const photo = photos[at];
      return photo ? (
        <div className="@container-size grid size-full place-items-center">
          <Image
            alt={photo.alt}
            blurDataURL={photo.blurDataURL}
            className="h-auto rounded-lg"
            height={photo.height}
            loading="eager"
            placeholder="blur"
            sizes="100vw"
            src={photo.src}
            style={{
              aspectRatio: `${photo.width} / ${photo.height}`,
              width: `min(100cqw, calc(100cqh * ${photo.width / photo.height}))`,
            }}
            width={photo.width}
          />
        </div>
      ) : null;
    },
    [photos]
  );
  return (
    <div className="@container mt-5">
      <ul className="grid auto-rows-[calc(100cqw/(var(--cols)*40))] grid-cols-[repeat(var(--cols),minmax(0,1fr))] @xl:[--cols:3] @xs:[--cols:2] [--cols:1]">
        {photos.map((photo, at) => (
          <li
            className="reveal p-1.5"
            key={photo.src}
            style={{ gridRow: `span ${tileSpan(photo)}` }}
          >
            <button
              className="group size-full overflow-hidden rounded-lg shadow-md outline-none focus-visible:ring-3 focus-visible:ring-ring/70"
              data-index={at}
              onClick={open}
              type="button"
            >
              <Image
                alt={photo.alt}
                blurDataURL={photo.blurDataURL}
                className="size-full object-cover group-hover:scale-105 motion-safe:transition-transform motion-safe:duration-300"
                height={photo.height}
                placeholder="blur"
                sizes={sizes}
                src={photo.src}
                width={photo.width}
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        caption={
          current ? (
            <p className="wrap-anywhere flex max-w-full items-center gap-3 rounded-lg border bg-card px-4 py-2 font-heading text-sm shadow-sm">
              <span className="line-clamp-2 min-w-0">{name}</span>
              <span className="shrink-0 text-muted-foreground">
                {(index ?? 0) + 1} / {photos.length}
              </span>
            </p>
          ) : null
        }
        count={photos.length}
        index={index}
        labels={labels}
        onIndexChange={change}
        renderSlide={renderSlide}
      />
    </div>
  );
};
