import type { ReactNode } from "react";
import { pageTitle } from "@/features/metadata/utils/page-title";
import { Page } from "@/shared/components/page";
import { SaeLogo } from "@/shared/components/sae-logo";
import { SITE } from "@/shared/constants/site";
import { NoticeTitle } from "./notice-title";

type NoticeFrameProps = {
  /** What follows the words: a retry button, a link back. */
  action?: ReactNode;
  description: string;
  heading: string;
  /** A line a report can quote (an error's digest). */
  reference?: string | undefined;
};

/**
 * How every notice (error, not found, offline) is drawn: allonfire's notice
 * stage and frame in SAE's look. The logo stands where allonfire's Designs
 * put a mascot; SAE has one look for every kind, so there is no `kind`. The
 * page names its tab while it shows.
 */
export const NoticeFrame = ({
  action,
  description,
  heading,
  reference,
}: NoticeFrameProps) => (
  <Page className="overflow-hidden" layout="centered">
    <NoticeTitle>{pageTitle(heading, SITE.NAME)}</NoticeTitle>
    <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-2 flex w-full max-w-sm flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:duration-500">
      <SaeLogo aria-hidden className="w-48 text-primary" />
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-balance text-3xl">{heading}</h1>
        <p className="text-balance text-muted-foreground">{description}</p>
        {reference ? (
          <p className="rounded-lg bg-muted px-3 py-1 text-muted-foreground text-sm">
            {reference}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  </Page>
);
