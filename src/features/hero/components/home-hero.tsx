import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Page } from "@/shared/components/page";
import { SITE } from "@/shared/constants/site";
import { cn } from "@/shared/utils/cn";
import { HERO } from "../constants/hero";
import { ExplodingAmp } from "./exploding-amp";

/** One beat of the story: its heading, then its words (shorter on a phone). */
const Beat = ({
  body,
  children,
  className,
  short,
}: {
  body: string;
  children: ReactNode;
  className?: string;
  short: string;
}) => (
  <section
    className={cn(
      "explode-beat flex flex-col gap-2 py-6 lg:justify-center",
      className
    )}
  >
    {children}
    <p className="max-w-xl text-lg md:hidden">{short}</p>
    <p className="max-w-2xl text-xl max-md:hidden lg:max-w-xl lg:text-2xl">
      {body}
    </p>
  </section>
);

/**
 * Home's first screen and the scroll under it (docs/design/journey.md): the
 * words over the Ultraphonix blowing apart (shorter words on a phone), on a ground that follows the theme,
 * with no client JavaScript.
 */
export const HomeHero = async () => {
  const t = await getTranslations("Home.hero");
  return (
    <Page as="section" className="explode-hero min-h-0 pt-0">
      <div
        className="explode-track flex flex-col lg:grid lg:grid-cols-[42fr_58fr] lg:gap-8"
        data-testid="hero-track"
      >
        <div
          aria-hidden="true"
          className="explode-progress explode-run"
          data-testid="hero-progress"
        />
        <div className="explode-copy">
          <Beat
            body={t("intro.body")}
            className="explode-intro"
            short={t("intro.short")}
          >
            <p className="font-semibold text-base text-primary uppercase tracking-widest">
              {t("intro.eyebrow")}
            </p>
            <h1 className="text-balance text-5xl lg:text-[4.75rem]">
              <span className="explode-ink">{SITE.NAME}</span>
            </h1>
          </Beat>
          {HERO.BEAT.LIST.map((beat) => (
            <Beat
              body={t(`${beat}.body`)}
              className={cn(beat === HERO.BEAT.PEAK && "explode-beat-peak")}
              key={beat}
              short={t(`${beat}.short`)}
            >
              <h2 className="text-balance text-4xl lg:text-5xl">
                <span className="explode-ink">{t(`${beat}.title`)}</span>
              </h2>
            </Beat>
          ))}
        </div>
        {/* After the words; in motion, behind them (explode.css). */}
        <ExplodingAmp className="lg:self-start" />
      </div>
    </Page>
  );
};
