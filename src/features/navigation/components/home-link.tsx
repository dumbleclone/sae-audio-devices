"use client";

import { useTranslations } from "next-intl";
import { ROUTE } from "@/features/i18n/constants/route";
import { Link, usePathname } from "@/features/i18n/navigation";
import { SaeLogo } from "@/shared/components/sae-logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

/** The logo is the way home, and says so in a tooltip beside it. */
export const HomeLink = () => {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            aria-current={pathname === ROUTE.HOME.PATH ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center"
            href={ROUTE.HOME.PATH}
          />
        }
      >
        <SaeLogo className="h-8 w-auto sm:h-10" />
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {t("home")}
      </TooltipContent>
    </Tooltip>
  );
};
