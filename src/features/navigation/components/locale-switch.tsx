"use client";

import { IconLanguage } from "@tabler/icons-react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "@/features/i18n/navigation";
import { routing } from "@/features/i18n/routing";
import { ClampedText } from "@/shared/components/clamped-text";
import { buttonVariants } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { useLocationHash } from "@/shared/hooks/use-location-hash";
import { cn } from "@/shared/utils/cn";
import { localizedHref } from "../utils/localized-href";

/**
 * One press shows the same page, at the same heading, in the other language. In the header it is the
 * language's code with its name in a tooltip; `labelled`, in the drawer, a
 * wide button with the icon and the name.
 */
export const LocaleSwitch = ({ labelled = false }: { labelled?: boolean }) => {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const name = t("otherLanguage");
  const hash = useLocationHash();
  const page = localizedHref(pathname, params);

  return routing.locales
    .filter((other) => other !== locale)
    .map((other) => {
      // A plain link, so the browser loads the page anew. Italian is at `/`:
      // its link goes through the proxy, which redirects `/it/…` there and
      // sets the language, and a navigation inside the page that followed the
      // redirect sometimes kept the English header under the Italian page.
      const href = `${getPathname({ forcePrefix: true, href: page, locale: other })}${hash}`;
      // `hrefLang` is also what marks it as a link that keeps the section,
      // writing the `href` itself when pressed before React does.
      const language = {
        hrefLang: other,
        lang: other,
        suppressHydrationWarning: true,
      };

      return labelled ? (
        <a
          className={cn(
            buttonVariants(),
            "h-auto min-h-10 min-w-0 flex-1 py-1 text-base"
          )}
          href={href}
          key={other}
          {...language}
        >
          <IconLanguage aria-hidden="true" className="size-5" />
          <ClampedText>{name}</ClampedText>
        </a>
      ) : (
        <Tooltip key={other}>
          <TooltipTrigger
            render={
              <a
                aria-label={name}
                className={cn(
                  buttonVariants({ size: "icon", variant: "outline" }),
                  "pointer-coarse:size-11 size-9"
                )}
                href={href}
                {...language}
              />
            }
          >
            {other.toUpperCase()}
          </TooltipTrigger>
          <TooltipContent lang={other}>{name}</TooltipContent>
        </Tooltip>
      );
    });
};
