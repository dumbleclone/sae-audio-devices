import { getTranslations } from "next-intl/server";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { resolveMediaImage } from "@/features/media/utils/media-entry";
import { publishedStem } from "@/features/media/utils/published-stem";
import type { CatalogModel } from "../constants/catalog-schema";
import { GalleryGrid } from "./gallery-grid";

/**
 * A Model's other photos, each saying what it shows. Their manifest entries
 * are read here: the manifest never reaches the browser.
 */
export const PhotoGallery = async ({
  name,
  photos,
}: {
  name: string;
  photos: CatalogModel["gallery"];
}) => {
  const t = await getTranslations("Model");
  return (
    <GalleryGrid
      labels={{
        close: t("preview.close"),
        next: t("preview.next"),
        previous: t("preview.previous"),
        title: t("preview.title"),
      }}
      name={name}
      photos={photos.map((photo) => {
        const { group, view } = photo;
        const { blurDataUrl, height, src, width } = resolveMediaImage(
          group,
          publishedStem(photo)
        );
        return {
          alt: t(`view.${view}`, { name }),
          blurDataURL: blurDataUrl,
          height,
          src,
          width,
        };
      })}
      sizes={CATALOG.SIZES}
    />
  );
};
