"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";
import type { modelHref } from "@/features/catalog/utils/models";
import { ROUTE } from "@/features/i18n/constants/route";
import { type AppHref, usePathname } from "@/features/i18n/navigation";
import { ClampedText } from "@/shared/components/clamped-text";
import { NAV_ICON } from "../constants/nav-icon";

/**
 * Only what a menu draws: the catalog itself stays on the server, so the
 * Model's address (`modelHref`) is worked out there.
 */
export type NavModel = {
  accessory: boolean;
  href: ReturnType<typeof modelHref>;
  name: string;
};

/** How a menu draws one of its links. */
export type RenderLink = (link: {
  current: boolean;
  href: AppHref;
  name: string;
}) => ReactNode;

/**
 * One Section as a menu draws it, built on the server (SiteHeader): its id is
 * the key of its title under `Nav`, its icon in `NAV_ICON` and its Home anchor.
 */
export type NavSection = {
  /** The index page's link label, listed first. */
  all: string;
  id: "amplifiers" | "cabinets";
  models: readonly NavModel[];
  name: string;
};

type ModelListProps = {
  renderLink: RenderLink;
  section: NavSection;
};

/** A menu's Models, the accessories under their own label. */
export const ModelList = ({ renderLink, section }: ModelListProps) => {
  const { all, id, models } = section;
  const kind = useTranslations("Kind");
  const pathname = usePathname();
  const params = useParams();
  const label = useId();

  // The Home section that lists them all. next-intl keeps a `hash` its type
  // does not name, so it is built apart from the call.
  const listing = {
    hash: id,
    pathname: ROUTE.HOME.PATH,
  };
  const item = (href: AppHref, name: string, current: boolean) => (
    <li key={name}>{renderLink({ current, href, name })}</li>
  );
  const model = ({ href, name }: NavModel) =>
    item(
      href,
      name,
      pathname === href.pathname && params.model === href.params.model
    );
  const accessories = models.filter((each) => each.accessory);

  return (
    <>
      <ul>
        {item(listing, all, false)}
        {models.filter((each) => !each.accessory).map(model)}
      </ul>
      {accessories.length > 0 && (
        <div className="border-t pt-1">
          <p
            className="flex items-center gap-2 px-2 py-1 font-bold text-sm"
            id={label}
          >
            <NAV_ICON.accessory
              aria-hidden="true"
              className="size-4 shrink-0"
            />
            <ClampedText>{kind("accessory")}</ClampedText>
          </p>
          <ul aria-labelledby={label}>{accessories.map(model)}</ul>
        </div>
      )}
    </>
  );
};
