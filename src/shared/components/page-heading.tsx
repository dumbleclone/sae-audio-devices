import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

type PageHeadingProps = ComponentProps<"h1"> & {
  /** At the display size, which grows with the viewport. */
  display?: boolean | undefined;
};

/** A page's one `h1`. */
export const PageHeading = ({
  children,
  className,
  display,
  ...props
}: PageHeadingProps) => (
  <h1
    className={cn(
      "text-balance",
      display ? "text-[clamp(2.25rem,7vw,3.25rem)]" : "text-3xl sm:text-4xl",
      className
    )}
    {...props}
  >
    {children}
  </h1>
);
