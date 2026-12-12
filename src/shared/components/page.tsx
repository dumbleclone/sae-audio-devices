import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * allonfire's AOFPage: every page keeps to the safe edges (base.css), clear
 * of a phone's corners, notch and home indicator, while its ground still runs
 * under them. A page overrides one side (`pb-24`) and keeps the rest; never a
 * whole `p-*`, which drops them all.
 */
const page = cva(
  "relative isolate mx-auto flex w-full max-w-(--page-width) flex-col bg-background pt-(--gutter-top) pr-(--gutter-right) pb-(--gutter-bottom) pl-(--gutter-left) text-foreground",
  {
    defaultVariants: { as: "main", layout: "stack" },
    variants: {
      /**
       * Only the page that is the screen fills its height; one nested in a
       * frame (`section`, `article`) is as tall as the frame lets it be.
       */
      as: { article: "", main: "min-h-dvh", section: "" },
      layout: {
        /** One short message and an action, centred (error, 404, offline). */
        centered: "items-center justify-center gap-4",
        /** Stacked on a phone, side by side from `lg` up. */
        split: "lg:flex-row",
        /** Top to bottom at every size. */
        stack: "",
      },
    },
  }
);

type PageTag = "article" | "main" | "section";

type PageProps = ComponentProps<"main"> &
  Omit<VariantProps<typeof page>, "as"> & {
    /** The element to render; `main` unless the page sits inside another. */
    as?: PageTag;
  };

/** A page frame on the theme's ground: `<main>` by default, any prop passed through. */
export const Page = ({
  as: Tag = "main",
  className,
  layout,
  ...props
}: PageProps) => (
  <Tag
    className={cn(page({ as: Tag, layout }), className)}
    data-layout={layout ?? "stack"}
    data-slot="page"
    {...props}
  />
);
