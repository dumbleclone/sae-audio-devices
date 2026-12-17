import {
  IconBoltFilled,
  IconBoxFilled,
  IconCircleCheckFilled,
  IconDeviceSpeakerFilled,
  IconHomeFilled,
  IconLeafFilled,
  IconStack2Filled,
  IconVolume4Filled,
  IconWorldFilled,
} from "@tabler/icons-react";
import { getTranslations } from "next-intl/server";
import type { ComponentProps } from "react";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { cn } from "@/shared/utils/cn";
import type { CatalogModel } from "../constants/catalog-schema";
import { factChip, factRow } from "./fact-card";

const SPEC_ICON = {
  chassis: IconBoxFilled,
  mains: IconHomeFilled,
  mainsOption: IconWorldFilled,
  output: IconVolume4Filled,
  power: IconBoltFilled,
  speakers: IconDeviceSpeakerFilled,
  versions: IconStack2Filled,
  wood: IconLeafFilled,
} as const satisfies Record<
  (typeof CATALOG.SPEC)[keyof typeof CATALOG.SPEC],
  unknown
>;

/**
 * A Model's facts, one row per key it has, in the catalog's order. A Model
 * with a single `feature` has it as the first row.
 */
export const SpecTable = async ({
  className,
  feature,
  specs,
  ...props
}: ComponentProps<"dl"> & {
  feature?: string | undefined;
  specs: CatalogModel["specs"];
}) => {
  const [t, tModel] = await Promise.all([
    getTranslations("Specs"),
    getTranslations("Model"),
  ]);
  const rows = [
    ...(feature
      ? [
          {
            Icon: IconCircleCheckFilled,
            label: tModel("features"),
            value: feature,
          },
        ]
      : []),
    ...Object.values(CATALOG.SPEC).flatMap((key) => {
      const value = specs[key];
      return value === undefined
        ? []
        : [{ Icon: SPEC_ICON[key], label: t(key), value }];
    }),
  ];
  return (
    <dl className={cn("grid grid-cols-1 gap-1", className)} {...props}>
      {rows.map(({ Icon, label, value }) => (
        <div className={factRow()} key={label}>
          <dt className="wrap-anywhere text-muted-foreground text-sm">
            <span aria-hidden="true" className={factChip()}>
              <Icon />
            </span>
            <span className="line-clamp-5">{label}</span>
          </dt>
          <dd className="wrap-anywhere line-clamp-5 font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
