import { getTranslations } from "next-intl/server";
import { CATALOG } from "@/features/catalog/constants/catalog";
import {
  modelHref,
  modelsInSection,
  type Section,
} from "@/features/catalog/utils/models";
import { HomeLink } from "./home-link";
import { LocaleSwitch } from "./locale-switch";
import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import type { NavModel, NavSection } from "./model-list";
import { ThemeToggle } from "./theme-toggle";

const navModels = (section: Section): NavModel[] =>
  modelsInSection(section).map(({ kind, name, slug }) => ({
    accessory: kind === CATALOG.KIND.ACCESSORY,
    href: modelHref(slug),
    name,
  }));

/**
 * The skip link and the header over every page. Its height is
 * `--header-height` (base.css), and it takes the top notch for all of them.
 */
export const SiteHeader = async () => {
  const t = await getTranslations("Nav");
  const sections: NavSection[] = Object.values(CATALOG.SECTION).map(
    (section) => ({
      all: t(section.ALL),
      id: section.ID,
      models: navModels(section),
      name: t(section.ID),
    })
  );

  return (
    <>
      <div className="absolute top-(--gutter-top) left-(--gutter-left) z-50">
        <a
          className="sr-only rounded-lg bg-primary text-primary-foreground focus:not-sr-only focus:inline-flex focus:min-h-11 focus:items-center focus:px-4"
          href="#content"
        >
          {t("skip")}
        </a>
      </div>
      <header className="sticky top-0 z-40 flex h-(--header-height) items-center justify-between gap-2 border-b bg-background pt-[env(safe-area-inset-top,0px)] pr-[calc(var(--gutter-right)+max(0px,(100%-var(--page-width))/2))] pl-[calc(var(--gutter-left)+max(0px,(100%-var(--page-width))/2))] [view-transition-name:site-header]">
        <HomeLink />
        <MainNav sections={sections} />
        <div className="flex items-center gap-1">
          <div className="hidden items-center gap-2 md:flex">
            <LocaleSwitch />
            <ThemeToggle />
          </div>
          <MobileNav sections={sections} />
        </div>
      </header>
    </>
  );
};
