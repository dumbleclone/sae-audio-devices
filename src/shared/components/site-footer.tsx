import { IconArrowUp } from "@tabler/icons-react";
import { getTranslations } from "next-intl/server";
import { ClampedText } from "@/shared/components/clamped-text";
import { ContactLinks } from "@/shared/components/contact-links";
import { SaeLogo } from "@/shared/components/sae-logo";
import { buttonVariants } from "@/shared/components/ui/button";
import { SITE } from "@/shared/constants/site";
import { cn } from "@/shared/utils/cn";

/**
 * Under every page, to the header's width: the logo and the contact links,
 * then whose it is and the way back up.
 */
export const SiteFooter = async () => {
  const t = await getTranslations("Footer");
  return (
    <footer className="mt-2.5 pt-2 pr-[calc(var(--gutter-right)+max(0px,(100%-var(--page-width))/2))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pl-[calc(var(--gutter-left)+max(0px,(100%-var(--page-width))/2))] text-sm">
      <div className="flex flex-col items-center gap-3 border-t pt-3 md:flex-row md:justify-between">
        <SaeLogo className="h-8 w-auto shrink-0" />
        <nav
          aria-label={t("label")}
          className="flex min-w-0 max-w-full flex-wrap justify-center gap-2 md:justify-end"
        >
          <ContactLinks />
        </nav>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
        <p className="min-w-0 text-muted-foreground">
          <ClampedText>© {SITE.NAME}</ClampedText>
        </p>
        {/* #top is the document's start, with no element of that id. */}
        <a
          className={cn(buttonVariants(), "h-auto min-h-10 gap-2 px-4 py-1")}
          href="#top"
        >
          <IconArrowUp aria-hidden="true" className="size-5" />
          <ClampedText className="max-w-24 leading-tight sm:max-w-40">
            {t("top")}
          </ClampedText>
        </a>
      </div>
    </footer>
  );
};
