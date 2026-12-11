import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

/** A page's one `h1`. */
export const PageHeading = ({
  children,
  className,
  ...props
}: ComponentProps<"h1">) => (
  <h1 className={cn("text-balance text-3xl sm:text-4xl", className)} {...props}>
    {children}
  </h1>
);
