"use client";

import {
  IconBrandFacebookFilled,
  IconBrandInstagramFilled,
  IconBrandWhatsappFilled,
  IconMailFilled,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { ClampedText } from "@/shared/components/clamped-text";
import { buttonVariants } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { SITE } from "@/shared/constants/site";
import { cn } from "@/shared/utils/cn";

const EXTERNAL = { rel: "noopener noreferrer", target: "_blank" } as const;

/**
 * How a visitor writes to Sergio: mail, WhatsApp and the two socials. No
 * forms. Each shows its icon on a phone, its name on a tablet and both on a
 * desktop; a tooltip names the icon alone. What holds them lays them out.
 */
export const ContactLinks = () => {
  const t = useTranslations("Footer");
  const links = [
    {
      href: `mailto:${SITE.CONTACT.EMAIL}`,
      Icon: IconMailFilled,
      label: t("email"),
    },
    {
      href: SITE.CONTACT.WHATSAPP_URL,
      Icon: IconBrandWhatsappFilled,
      label: t("whatsapp"),
      ...EXTERNAL,
    },
    {
      href: SITE.SOCIAL.INSTAGRAM,
      Icon: IconBrandInstagramFilled,
      label: t("instagram"),
      ...EXTERNAL,
    },
    {
      href: SITE.SOCIAL.FACEBOOK,
      Icon: IconBrandFacebookFilled,
      label: t("facebook"),
      ...EXTERNAL,
    },
  ];
  return links.map(({ Icon, label, ...link }) => (
    <Tooltip key={link.href}>
      <TooltipTrigger
        render={
          <a
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-auto min-h-10 min-w-11 gap-2 px-3 py-1"
            )}
            {...link}
          />
        }
      >
        <Icon aria-hidden="true" className="size-5 md:hidden lg:block" />
        <span className="sr-only md:not-sr-only">
          <ClampedText className="max-w-32 leading-tight">{label}</ClampedText>
        </span>
      </TooltipTrigger>
      <TooltipContent className="md:hidden">{label}</TooltipContent>
    </Tooltip>
  ));
};
