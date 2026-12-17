"use client";

import { useTranslations } from "next-intl";
import { ROUTE } from "@/features/i18n/constants/route";
import {
  type AppHref,
  homeSection,
  Link,
  usePathname,
} from "@/features/i18n/navigation";
import { ClampedText } from "@/shared/components/clamped-text";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/shared/components/ui/navigation-menu";
import { ANCHOR } from "@/shared/constants/anchor";
import { cn } from "@/shared/utils/cn";
import { NAV_ICON } from "../constants/nav-icon";
import { ModelList, type NavSection, type RenderLink } from "./model-list";

const menuLink: RenderLink = ({ current, href, name }) => (
  <NavigationMenuLink
    active={current}
    className="min-h-11"
    closeOnClick
    render={<Link href={href} />}
  >
    <ClampedText>{name}</ClampedText>
  </NavigationMenuLink>
);

type MainNavProps = { sections: readonly NavSection[] };

/** The menu across the header, from `md` up. */
export const MainNav = ({ sections }: MainNavProps) => {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  // Contact is a part of Home, never a page, so its entry is never the
  // current one.
  const contact = homeSection(ANCHOR.CONTACT);

  const page = (
    href: AppHref,
    name: string,
    Icon: (typeof NAV_ICON)[keyof typeof NAV_ICON]
  ) => (
    <NavigationMenuItem className="min-w-0">
      <NavigationMenuLink
        active={pathname === href}
        className={cn(
          navigationMenuTriggerStyle(),
          "h-11 w-auto max-w-full gap-1.5"
        )}
        render={<Link href={href} />}
      >
        <Icon aria-hidden="true" className="shrink-0" />
        <ClampedText className="max-w-24 text-left leading-tight lg:max-w-28 xl:max-w-36">
          {name}
        </ClampedText>
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
  const menu = (section: NavSection) => {
    const Icon = NAV_ICON[section.id];
    return (
      <NavigationMenuItem className="min-w-0" key={section.id}>
        <NavigationMenuTrigger className="h-11 w-auto max-w-full gap-1.5">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          <ClampedText className="max-w-24 text-left leading-tight lg:max-w-28 xl:max-w-36">
            {section.name}
          </ClampedText>
        </NavigationMenuTrigger>
        <NavigationMenuContent className="min-w-56 max-w-72">
          <ModelList renderLink={menuLink} section={section} />
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  };

  return (
    <NavigationMenu
      aria-label={t("primary")}
      className="hidden min-w-0 md:flex"
    >
      <NavigationMenuList className="min-w-0 gap-0.5">
        {sections.map(menu)}
        {page(ROUTE.LAB.PATH, t("lab"), NAV_ICON.lab)}
        {page(contact, t("contact"), NAV_ICON.contact)}
      </NavigationMenuList>
    </NavigationMenu>
  );
};
