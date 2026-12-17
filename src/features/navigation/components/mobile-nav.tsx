"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import { useTranslations } from "next-intl";
import { type ReactNode, useCallback, useState } from "react";
import { ROUTE } from "@/features/i18n/constants/route";
import {
  type AppHref,
  homeSection,
  Link,
  usePathname,
} from "@/features/i18n/navigation";
import { ClampedText } from "@/shared/components/clamped-text";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import { ANCHOR } from "@/shared/constants/anchor";
import { NAV_ICON } from "../constants/nav-icon";
import { LocaleSwitch } from "./locale-switch";
import { ModelList, type NavSection, type RenderLink } from "./model-list";
import { ThemeToggle } from "./theme-toggle";

type MobileNavProps = { sections: readonly NavSection[] };

const entry = cva(
  "flex min-h-10 items-center gap-2 rounded-lg px-2 py-1 hover:bg-muted aria-[current=page]:bg-muted",
  {
    variants: {
      level: {
        model:
          "text-base text-muted-foreground aria-[current=page]:text-foreground",
        page: "font-heading text-lg",
      },
    },
  }
);

/** The same menu as a drawer, under `md`. A choice closes it. */
export const MobileNav = ({ sections }: MobileNavProps) => {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  // Contact is a part of Home, so its entry is never the current one.
  const contact = homeSection(ANCHOR.CONTACT);

  // A page of the menu is bold behind its icon; the Models under one are
  // smaller, on its branch.
  const drawerLink = ({
    current,
    href,
    icon,
    name,
  }: Parameters<RenderLink>[0] & { icon?: ReactNode }) => (
    <Link
      aria-current={current ? "page" : undefined}
      className={entry({ level: icon ? "page" : "model" })}
      href={href}
      onClick={close}
    >
      {icon}
      <ClampedText>{name}</ClampedText>
    </Link>
  );
  const page = (
    href: AppHref,
    name: string,
    Icon: (typeof NAV_ICON)[keyof typeof NAV_ICON]
  ) =>
    drawerLink({
      current: pathname === href,
      href,
      icon: <Icon aria-hidden="true" className="size-5 shrink-0" />,
      name,
    });
  const section = (each: NavSection) => {
    const Icon = NAV_ICON[each.id];

    return (
      <div key={each.id}>
        <p className="flex min-h-10 items-center gap-2 px-2 py-1 font-heading text-lg">
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <ClampedText>{each.name}</ClampedText>
        </p>
        <div className="ml-4 border-l-2 pl-1 *:border-t-0">
          <ModelList renderLink={drawerLink} section={each} />
        </div>
      </div>
    );
  };

  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger
        aria-label={t("menu")}
        className="md:hidden"
        render={<Button className="size-11" size="icon" variant="ghost" />}
      >
        <IconMenu2 aria-hidden="true" className="size-6" />
      </SheetTrigger>
      <SheetContent
        className="gap-0 overflow-y-auto overscroll-contain pr-[max(--spacing(3),env(safe-area-inset-right,0px))] pb-[max(--spacing(4),env(safe-area-inset-bottom,0px))] pl-2 data-[side=right]:w-[85%]"
        showCloseButton={false}
      >
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-popover pt-[max(--spacing(3),env(safe-area-inset-top,0px))] pb-4">
          <SheetTitle className="min-w-0 px-2 text-2xl">
            <ClampedText>{t("menu")}</ClampedText>
          </SheetTitle>
          {/* 36px drawn, 44px to the finger. */}
          <SheetClose
            aria-label={t("close")}
            render={
              <Button
                className="relative size-9 shrink-0 border-primary text-primary after:absolute after:-inset-1 hover:text-primary dark:border-primary"
                size="icon"
                variant="outline"
              />
            }
          >
            <IconX aria-hidden="true" className="size-5" />
          </SheetClose>
        </div>
        <nav aria-label={t("primary")} className="flex flex-col gap-2">
          {page(ROUTE.HOME.PATH, t("home"), NAV_ICON.home)}
          {sections.map(section)}
          <div>
            {page(ROUTE.LAB.PATH, t("lab"), NAV_ICON.lab)}
            {page(contact, t("contact"), NAV_ICON.contact)}
          </div>
        </nav>
        <div className="mt-auto flex w-full max-w-xs shrink-0 items-center gap-2 px-2 pt-6">
          <LocaleSwitch labelled />
          <ThemeToggle className="border-primary text-primary hover:text-primary dark:border-primary" />
        </div>
      </SheetContent>
    </Sheet>
  );
};
