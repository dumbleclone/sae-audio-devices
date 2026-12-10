"use client";

import { IconX } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import type { ToasterProps } from "sonner";
import { Toaster as ShadcnToaster } from "@/shared/components/ui/sonner";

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

/**
 * allonfire's AOFToaster, without the kinds' colours (no page sends a kind
 * yet): shadcn's Sonner kept off the safe edges, with a close button and the
 * region it announces in named in the page's language. Takes Sonner's props,
 * which win over these.
 */
export const Toaster = (props: ToasterProps) => {
  const t = useTranslations("Common.Toast");
  return (
    <ShadcnToaster
      closeButton
      containerAriaLabel={t("region")}
      icons={{ close: <IconX aria-hidden className="size-5" /> }}
      mobileOffset={EDGES}
      offset={EDGES}
      toastOptions={{ closeButtonAriaLabel: t("close") }}
      {...props}
    />
  );
};
