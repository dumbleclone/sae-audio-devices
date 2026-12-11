import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

/** The `<body>` every document of the site draws: the theme's ground, text and font. */
export const SiteBody = ({ className, ...props }: ComponentProps<"body">) => (
  <body
    className={cn(
      "min-h-dvh bg-background font-sans text-foreground antialiased",
      className
    )}
    {...props}
  />
);
