"use client";

import { IconLanguage } from "@tabler/icons-react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/features/i18n/navigation";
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
  const href = localizedHref(pathname, params, hash);

  return routing.locales
    .filter((other) => other !== locale)
    .map((other) => {
      const link = {
        href,
        hrefLang: other,
        lang: other,
        locale: other,
      };

      return labelled ? (
        <Link
          className={cn(
            buttonVariants(),
            "h-auto min-h-10 min-w-0 flex-1 py-1 text-base"
          )}
          key={other}
          {...link}
        >
          <IconLanguage aria-hidden="true" className="size-5" />
          <ClampedText>{name}</ClampedText>
        </Link>
      ) : (
        <Tooltip key={other}>
          <TooltipTrigger
            render={
              <Link
                aria-label={name}
                className={cn(
                  buttonVariants({ size: "icon", variant: "outline" }),
                  "pointer-coarse:size-11 size-9"
                )}
                {...link}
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
