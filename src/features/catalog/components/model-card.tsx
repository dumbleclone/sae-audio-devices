import { IconArrowRight, IconPlus } from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import { useLocale, useTranslations } from "next-intl";
import { type ComponentProps, ViewTransition } from "react";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { Link } from "@/features/i18n/navigation";
import { MediaImage } from "@/features/media/components/media-image";
import { publishedStem } from "@/features/media/utils/published-stem";
import { ClampedText } from "@/shared/components/clamped-text";
import { buttonVariants } from "@/shared/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/shared/components/ui/collapsible";
import { cn } from "@/shared/utils/cn";
import type { CatalogModel, ModelSlug } from "../constants/catalog-schema";
import { modelHref, modelMorphName } from "../utils/models";

/**
 * What the facts say again once their panel is up steps back, where there is a
 * pointer or a keyboard: a touch screen has no panel.
 */
const underPanel = cva(
  "group-hover:opacity-15 motion-safe:transition-opacity [@media(hover:hover)]:group-focus-within:opacity-15"
);

/**
 * A Model as a card, all one link to its page: its photo, name and power,
 * leaning a little (the other way on every second one), a second photo tucked
 * behind the first and both just past its edge. Its
 * summary and a button slide up over the photo on hover or keyboard focus;
 * where nothing hovers, a plus beside the name opens them under it.
 */
export const ModelCard = ({
  className,
  slug,
  ...props
}: ComponentProps<"article"> & { slug: ModelSlug }) => {
  const { front, name, specs }: CatalogModel = CATALOG.MODEL[slug];
  const behind = CATALOG.CARD_PHOTOS[slug];
  const t = useTranslations();
  const locale = useLocale();
  // The name over a short red line, as a section's title has.
  const title = (
    <span className="inline-block max-w-full">
      <ClampedText>{name}</ClampedText>
      <span aria-hidden="true" className="mt-1 block h-0.75 w-1/2 bg-primary" />
    </span>
  );
  // A cabinet has no power: its speakers say what it is.
  const headline = specs.power ?? specs.speakers;
  // What the panel and the plus both open onto. The button only looks like one:
  // the whole card is the link.
  const facts = (
    <>
      {headline ? (
        <p className="line-clamp-2 max-w-full font-semibold text-base text-primary">
          {headline}
        </p>
      ) : null}
      <p className="line-clamp-3 max-w-full text-base text-muted-foreground">
        {t(`Models.${slug}.summary`)}
      </p>
      <span
        aria-hidden="true"
        // Never under the pointer itself, so the card's hover lifts it.
        className={cn(
          buttonVariants(),
          "mt-2 h-auto min-h-11 max-w-full gap-2 px-6 font-semibold text-base group-hover:shadow-md motion-safe:group-hover:[&_svg]:scale-110"
        )}
      >
        <ClampedText className="line-clamp-1">
          {t("Home.card.discover")}
        </ClampedText>
        <IconArrowRight
          aria-hidden="true"
          className="size-5 group-hover:translate-x-1 motion-safe:transition-transform"
        />
      </span>
    </>
  );

  return (
    <article
      className={cn(
        // The ring is the keyboard's: a press with a mouse or finger draws none.
        "tilt group relative flex h-full rotate-[-0.5deg] flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground shadow-md hover:shadow-lg has-focus-visible:ring-2 has-focus-visible:ring-ring/70 [li:nth-child(even)_&]:rotate-[0.5deg]",
        className
      )}
      {...props}
    >
      {/* The photos are laid in the box, not left to size it: a tall one would
          stretch it and lie on the name. */}
      <div className="relative -mt-3 aspect-8/5">
        {behind ? (
          <MediaImage
            alt=""
            className="absolute -top-3 -left-5 h-4/5 w-1/2 -rotate-8 object-contain object-top-right drop-shadow-lg"
            cutout
            group={slug}
            sizes="(min-width: 40rem) 14rem, 55vw"
            stem={publishedStem({ cutout: true, group: slug, stem: behind })}
          />
        ) : null}
        {/* The same name on the Model's page: the photo morphs into it. Per
            language, so switching it morphs nothing. */}
        <ViewTransition
          default="none"
          name={modelMorphName(locale, slug)}
          share="morph"
        >
          <div className={cn("absolute inset-0", behind && "translate-x-[4%]")}>
            <MediaImage
              alt=""
              className="absolute inset-0 size-full rotate-2 object-contain drop-shadow-xl"
              cutout
              group={front.group}
              sizes={CATALOG.SIZES}
              stem={publishedStem(front)}
            />
          </div>
        </ViewTransition>
      </div>
      {/* Not positioned: the link's overlay has to cover the whole card. */}
      <div>
        <h3
          className={cn(
            "text-xl [@media(hover:none)]:flex [@media(hover:none)]:min-h-11 [@media(hover:none)]:items-center [@media(hover:none)]:pr-14",
            underPanel()
          )}
        >
          <Link
            className="min-w-0 outline-hidden after:absolute after:inset-0"
            href={modelHref(slug)}
          >
            {title}
          </Link>
        </h3>
        <Collapsible className="pointer-events-none relative hidden [@media(hover:none)]:block">
          {/* Above the card's link, which covers the rest. */}
          <CollapsibleTrigger
            aria-label={t("Home.card.details", { name })}
            className={cn(
              buttonVariants({ size: "icon", variant: "outline" }),
              "group/plus pointer-events-auto absolute right-0 bottom-full z-10 size-11 border-primary text-primary hover:text-primary data-panel-open:bg-primary data-panel-open:text-primary-foreground dark:border-primary dark:data-panel-open:bg-primary"
            )}
          >
            <IconPlus
              aria-hidden="true"
              className="size-5 group-data-panel-open/plus:rotate-45 motion-safe:transition-transform"
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="motion-safe:data-open:fade-in motion-safe:data-open:slide-in-from-top-2 flex flex-col items-start gap-2 pt-4 motion-safe:data-open:animate-in">
            {facts}
          </CollapsibleContent>
        </Collapsible>
      </div>
      {headline ? (
        <p
          className={cn(
            // Faded, it paints over the card's link and would take the press.
            "pointer-events-none line-clamp-2 text-base text-muted-foreground [@media(hover:none)]:hidden",
            underPanel()
          )}
        >
          {headline}
        </p>
      ) : null}
      {/* Over the card's link, which must still take the press. The window the
          panel slides up in: the card itself lets its photos out. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl [@media(hover:none)]:hidden">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-[101%] flex-col items-start gap-1.5 border-primary border-t-2 bg-card p-4 group-focus-within:translate-y-0 group-hover:translate-y-0 motion-safe:transition-transform motion-safe:duration-300">
          {/* The name again, for the eye only. */}
          <span aria-hidden="true" className="max-w-full font-heading text-xl">
            {title}
          </span>
          {facts}
        </div>
      </div>
    </article>
  );
};
