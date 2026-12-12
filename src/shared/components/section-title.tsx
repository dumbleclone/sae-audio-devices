import type { Icon as TablerIcon } from "@tabler/icons-react";
import type { ComponentProps } from "react";
import { cn } from "@/shared/utils/cn";

/** A section's heading over a red rule half as wide as it, always whole. */
export const SectionTitle = ({
  children,
  className,
  ...props
}: ComponentProps<"div">) => (
  <div className={cn("w-fit", className)} {...props}>
    {children}
    <span
      aria-hidden="true"
      className="-mt-0.5 block h-0.75 w-1/2 bg-primary"
      data-slot="title-rule"
    />
  </div>
);

/** A title's words behind its section's icon. */
export const TitleText = ({
  children,
  className,
  icon: Icon,
  ...props
}: ComponentProps<"span"> & {
  icon: TablerIcon;
}) => (
  <span className={cn("inline-flex items-center gap-3", className)} {...props}>
    <Icon aria-hidden="true" className="size-[0.9em] shrink-0 text-primary" />
    {children}
  </span>
);
