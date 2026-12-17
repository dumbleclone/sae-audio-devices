import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

/**
 * A label or title that survives long words: two lines at most, then an ellipsis,
 * and a word is never split between lines (one too wide for its box is cut).
 */
export const ClampedText = ({
  className,
  ...props
}: ComponentProps<"span">) => (
  <span
    className={cn(
      "wrap-normal line-clamp-2 min-w-0 hyphens-none whitespace-normal",
      className
    )}
    {...props}
  />
);
