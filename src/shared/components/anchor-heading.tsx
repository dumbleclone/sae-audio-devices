import type { ComponentProps } from "react";
import type { ANCHOR } from "@/shared/constants/anchor";
import { cn } from "@/shared/utils/cn";

/**
 * A section's heading that is also its address: `#id` in the URL lands on it,
 * pressing it puts that address in the bar, and `HashSpy` follows the scroll.
 */
export const AnchorHeading = ({
  children,
  className,
  id,
  ...props
}: ComponentProps<"h2"> & {
  id: (typeof ANCHOR)[keyof typeof ANCHOR];
}) => (
  <h2
    className={cn("scroll-mt-[calc(var(--header-height)+1rem)]", className)}
    id={id}
    {...props}
  >
    <a className="underline-offset-4 hover:underline" href={`#${id}`}>
      {children}
    </a>
  </h2>
);
