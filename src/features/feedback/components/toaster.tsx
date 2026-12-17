"use client";

import {
  IconSquareRoundedCheck,
  IconSquareRoundedX,
  IconX,
} from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import { useTranslations } from "next-intl";
import type { ToasterProps } from "sonner";
import { Toaster as ShadcnToaster } from "@/shared/components/ui/sonner";
import { cn } from "@/shared/utils/cn";

/**
 * The page's edges (`--gutter-*`, base.css), so a toast keeps clear of a
 * phone's corners, notch and home indicator. Sonner reads `mobileOffset`
 * below 600px and `offset` above.
 */
const EDGES = {
  bottom: "var(--gutter-bottom, 1.5rem)",
  left: "var(--gutter-left, 1.5rem)",
  right: "var(--gutter-right, 1.5rem)",
  top: "var(--gutter-top, 1.5rem)",
} as const satisfies ToasterProps["offset"];

/** allonfire's pictograms: each kind's sign in a rounded square. */
const ICONS = {
  close: <IconX aria-hidden className="size-5" />,
  error: <IconSquareRoundedX aria-hidden />,
  success: <IconSquareRoundedCheck aria-hidden />,
} as const satisfies ToasterProps["icons"];

/**
 * allonfire's AOFToaster look: a toast that says how something went is
 * filled with its kind's colour, deep enough for white words at 7:1 in both
 * themes, edged in a faint line of them; the pictogram and the words say it
 * without the colour. Sonner styles a toast through attribute selectors, so
 * these win with `!`.
 */
const notice = cva("border-current/15! text-toast-foreground!", {
  variants: {
    kind: {
      error: "bg-toast-error!",
      success: "bg-toast-success!",
    },
  },
});

/**
 * allonfire's AOFToaster with its error and success kinds only: shadcn's
 * Sonner kept off the safe edges, with a close button and the region it
 * announces in named in the page's language. Takes Sonner's props, which win
 * over these.
 */
export const Toaster = (props: ToasterProps) => {
  const t = useTranslations("Common.Toast");
  return (
    <ShadcnToaster
      // Wider than Sonner's 356px (set inline, so this wins with `!`); a
      // phone keeps the full width.
      className="toaster group [--width:26rem]!"
      closeButton
      containerAriaLabel={t("region")}
      icons={ICONS}
      mobileOffset={EDGES}
      offset={EDGES}
      toastOptions={{
        classNames: {
          // Small, in the top right corner, so the words keep the width; its
          // `::after` makes the 44px a finger needs.
          closeButton: cn(
            "transform-none! top-1.5! right-1.5! left-auto! size-7! rounded-md! border-0! bg-transparent! text-current! shadow-none! outline-none after:absolute after:-inset-2 after:content-[''] hover:bg-current/20! focus-visible:ring-3! focus-visible:ring-current/50! [&_svg]:stroke-[2.5]"
          ),
          error: notice({ kind: "error" }),
          // The pictogram on a darker band down the left edge, stretched over the
          // toast's own padding, at the height of the first line.
          icon: cn(
            "static! flex! items-start! justify-center! self-stretch! mx-0! -my-3.5! h-auto! w-12! shrink-0 rounded-l-[inherit] bg-black/20 pt-4 [&>svg]:size-6"
          ),
          success: notice({ kind: "success" }),
          title: cn("wrap-break-word"),
          toast: cn(
            "data-[styled=true]:items-start! font-sans! data-[styled=true]:gap-3.5! data-[styled=true]:py-3.5! data-[styled=true]:pr-10! data-[styled=true]:pl-4! data-[styled=true]:text-base! data-[styled=true]:has-data-icon:pl-0!"
          ),
        },
        closeButtonAriaLabel: t("close"),
      }}
      {...props}
    />
  );
};
