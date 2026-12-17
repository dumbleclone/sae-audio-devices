import {
  IconCircleCheckFilled,
  IconGaugeFilled,
  IconListDetailsFilled,
  IconPhotoFilled,
} from "@tabler/icons-react";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { MediaImage } from "@/features/media/components/media-image";
import { publishedStem } from "@/features/media/utils/published-stem";
import { Page } from "@/shared/components/page";
import { PageHeading } from "@/shared/components/page-heading";
import { SectionTitle, TitleText } from "@/shared/components/section-title";
import { cn } from "@/shared/utils/cn";
import { type modelBySlug, modelMorphName } from "../utils/models";
import { FactCard, factChip, factRow } from "./fact-card";
import { PhotoGallery } from "./photo-gallery";
import { SpecTable } from "./spec-table";

/** A Model's page: its photo and what it is, its facts, more photos. */
export const ModelDetail = async ({
  model: { front, gallery, name, slug, specs },
}: {
  model: NonNullable<ReturnType<typeof modelBySlug>>;
}) => {
  const [t, { Models }, locale] = await Promise.all([
    getTranslations("Model"),
    getMessages(),
    getLocale(),
  ]);
  // The messages themselves: how many features there are differs by Model.
  const { features, summary } = Models[slug];
  const list = Object.entries(features);
  // One feature is a row among the specs: a card for it alone would be bare.
  const lone = list.length === 1 ? list[0]?.[1] : undefined;

  return (
    <Page>
      <article className="flex flex-col gap-14">
        <div className="grid items-center gap-8 lg:grid-cols-2 sm:landscape:grid-cols-2">
          <ViewTransition
            default="none"
            name={modelMorphName(locale, slug)}
            share="morph"
          >
            <div className="aspect-4/3 min-w-0 bg-radial from-primary/15 to-70% to-transparent">
              <MediaImage
                alt={name}
                className="size-full object-contain drop-shadow-2xl"
                cutout
                group={front.group}
                lcp
                sizes="(min-width: 64rem) 45vw, 90vw"
                stem={publishedStem(front)}
              />
            </div>
          </ViewTransition>
          <div className="min-w-0">
            <SectionTitle className="max-w-full">
              <PageHeading className="wrap-anywhere mb-1.5 line-clamp-3">
                {name}
              </PageHeading>
            </SectionTitle>
            <p className="wrap-anywhere mt-4 line-clamp-5 text-lg">{summary}</p>
          </div>
        </div>
        <div
          className={cn(
            "grid grid-cols-1 gap-x-6 gap-y-10",
            lone === undefined && "lg:grid-cols-2 sm:landscape:grid-cols-2"
          )}
        >
          {lone === undefined && (
            <FactCard icon={IconListDetailsFilled} title={t("features")}>
              <ul className="grid gap-1">
                {list.map(([key, feature]) => (
                  <li className={factRow()} key={key}>
                    <span aria-hidden="true" className={factChip()}>
                      <IconCircleCheckFilled />
                    </span>
                    <span className="wrap-anywhere line-clamp-5">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </FactCard>
          )}
          <FactCard icon={IconGaugeFilled} title={t("specs")}>
            <SpecTable
              className={cn(lone !== undefined && "sm:grid-cols-2")}
              feature={lone}
              specs={specs}
            />
          </FactCard>
        </div>
        {gallery.length > 0 && (
          <section aria-labelledby="gallery">
            <SectionTitle>
              <h2 className="mb-1.5 text-2xl" id="gallery">
                <TitleText icon={IconPhotoFilled}>{t("gallery")}</TitleText>
              </h2>
            </SectionTitle>
            <PhotoGallery name={name} photos={gallery} />
          </section>
        )}
      </article>
    </Page>
  );
};
