import type { ComponentProps } from "react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

type SubmitButtonProps = Omit<
  ComponentProps<typeof Button>,
  "aria-busy" | "className" | "type"
> & {
  className?: string | undefined;
  /** True while the action runs: `useActionState`'s flag. */
  pending: boolean;
};

/**
 * The form's submit button (allonfire's `AOFSubmitButton`): `pending` comes
 * from the action's transition, which knows when the request ends; while
 * pending the button is disabled, so a second press sends nothing, but still
 * focusable, so a keyboard keeps its place.
 */
export const SubmitButton = ({
  className,
  disabled,
  pending,
  ...props
}: SubmitButtonProps) => (
  <Button
    {...props}
    aria-busy={pending || undefined}
    // `disabled:` styles only reach the native attribute. With reduced motion
    // Send does not fade in from grey as the page hydrates.
    className={cn(
      "data-disabled:opacity-50 motion-reduce:transition-none",
      className
    )}
    disabled={pending || disabled}
    focusableWhenDisabled={pending}
    type="submit"
  />
);
