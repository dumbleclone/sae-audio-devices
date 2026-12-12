import type { Icon as TablerIcon } from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import type { ComponentProps } from "react";
import { SectionTitle } from "@/shared/components/section-title";
import { cn } from "@/shared/utils/cn";

/** One fact in a card: room for its icon, a tint and a nudge under the pointer. */
export const factRow = cva(
  "relative flex min-h-14 min-w-0 flex-col justify-center rounded-lg py-2 pr-2.5 pl-14 transition-[translate,background-color] hover:bg-primary/10 motion-safe:hover:translate-x-1"
);

/** The icon's tile at a fact's left. */
export const factChip = cva(
  "absolute top-1/2 left-2.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg bg-primary/10 text-primary [&_svg]:size-5"
);

/**
 * A card of facts under its title: a red edge, its icon on a tile that leans
 * out of the top, and the same icon faint in the corner.
 */
export const FactCard = ({
  children,
  className,
  icon: Icon,
  title,
  ...props
}: ComponentProps<"section"> & { icon: TablerIcon; title: string }) => (
  <section
    className={cn(
      "reveal group relative isolate min-w-0 rounded-xl border border-t-3 border-t-primary bg-linear-to-br from-55% from-card to-[color-mix(in_srgb,var(--primary)_8%,var(--card))] p-4 pt-5 text-card-foreground shadow-md transition-[translate,box-shadow] hover:shadow-xl motion-safe:hover:-translate-y-1",
      className
    )}
    {...props}
  >
    <span
      aria-hidden="true"
      className="absolute -top-5 left-5 grid size-13 -rotate-6 place-items-center rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/30 group-hover:rotate-3 motion-safe:transition-transform"
    >
      <Icon className="size-7" />
    </span>
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 overflow-hidden rounded-xl"
    >
      <Icon className="absolute -right-4 -bottom-6 size-40 -rotate-12 text-primary opacity-10" />
    </span>
    <SectionTitle className="mb-4 ml-17">
      <h2 className="wrap-anywhere mb-1.5 line-clamp-3 text-2xl">{title}</h2>
    </SectionTitle>
    {children}
  </section>
);
