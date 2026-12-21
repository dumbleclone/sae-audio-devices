import {
  IconAdjustments,
  IconBolt,
  IconDeviceAudioTape,
  IconDeviceSpeaker,
  IconDisc,
  IconGauge,
  IconGuitarPick,
  IconTool,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { MediaImage } from "@/features/media/components/media-image";
import { ClampedText } from "@/shared/components/clamped-text";
import { cn } from "@/shared/utils/cn";

type Service = (typeof CATALOG.SERVICES)[number];

const SERVICE_ICON = {
  bias: IconGauge,
  build: IconBolt,
  cabinets: IconDeviceSpeaker,
  pedals: IconDeviceAudioTape,
  pickups: IconGuitarPick,
  powerScaler: IconAdjustments,
  recone: IconDisc,
  repair: IconTool,
} as const satisfies Record<Service, unknown>;

/**
 * A Lab service as a card, tilted a little: left, or right if `flipped`. Its
 * photos lie over one another and past the card's edges. A `teaser` puts the
 * pictures on top and lifts under the pointer, leading nowhere; without, they
 * sit beside the words, on the right if `flipped`.
 */
export const ServiceCard = ({
  className,
  flipped = false,
  heading: Heading,
  service,
  teaser = false,
  ...props
}: ComponentProps<"article"> & {
  flipped?: boolean;
  heading: "h2" | "h3";
  service: Service;
  teaser?: boolean;
}) => {
  const t = useTranslations("Lab");
  const name = t(`titles.${service}`);
  const Icon = SERVICE_ICON[service];
  const beside = !teaser;
  const photos = CATALOG.SERVICE_PHOTOS[service];

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-xl border bg-card text-card-foreground shadow-lg",
        flipped ? "rotate-1" : "-rotate-1",
        beside
          ? "isolate border-t-3 border-t-primary bg-linear-to-br from-55% from-card to-[color-mix(in_srgb,var(--primary)_8%,var(--card))] sm:grid sm:grid-cols-2"
          : "tilt hover:shadow-xl",
        className
      )}
      {...props}
    >
      {beside && (
        // The icon faint in the corner under the words, like a Model's cards.
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden rounded-xl"
        >
          <Icon
            className={cn(
              "absolute -bottom-6 size-40 text-primary opacity-5 sm:size-48 dark:opacity-10",
              flipped ? "-left-4 rotate-12" : "-right-4 -rotate-12"
            )}
          />
        </span>
      )}
      {/* Out past the card's top, and its outer side beside the words. */}
      <div
        className={cn(
          // Stacked, the leaning photos need room of their own: `py-8`.
          "-mx-3 -mt-4 grid min-h-64 place-items-center py-8 sm:min-h-80 sm:py-0",
          beside ? "sm:-my-4" : "sm:-mt-10",
          beside && (flipped ? "sm:order-last sm:-mr-12" : "sm:-ml-12")
        )}
      >
        {photos.map(({ group, stem }, index) => (
          <MediaImage
            alt={t("photo", { name, number: index + 1 })}
            className={cn(
              "col-start-1 row-start-1 aspect-4/3 w-[84%] max-w-sm rounded-md border-4 border-white object-cover shadow-2xl",
              // Alone, it is lifted past the card's top, not piled.
              index === 0 &&
                (photos.length === 1
                  ? "z-20 translate-x-[5%] translate-y-[-10%] rotate-2"
                  : "z-20 translate-x-[6%] translate-y-[9%] rotate-3"),
              index === 1 &&
                "z-10 translate-x-[-9%] translate-y-[-13%] -rotate-6",
              index === 2 && "translate-x-[3%] translate-y-[-14%] rotate-6"
            )}
            group={group}
            key={`${group}/${stem}`}
            sizes={CATALOG.SIZES}
            stem={stem}
          />
        ))}
      </div>
      <div className={cn("w-full min-w-0 p-6", beside && "self-center")}>
        {/* Always two lines tall: a longer name moves nothing under it. */}
        <Heading className="flex min-h-[2lh] items-start gap-3 text-2xl sm:text-3xl">
          {/* As tall as a line, so a name on two lines keeps it by the first. */}
          <Icon aria-hidden="true" className="h-lh w-8 shrink-0 text-primary" />
          <ClampedText>{name}</ClampedText>
        </Heading>
        <p className="mt-3 line-clamp-8 text-base text-muted-foreground sm:text-lg">
          {t(`services.${service}`)}
        </p>
      </div>
    </article>
  );
};
