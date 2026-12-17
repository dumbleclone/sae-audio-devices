"use client";

import { useTranslations } from "next-intl";
import {
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { z } from "zod";
import { cn } from "@/shared/utils/cn";
import { MESSAGE } from "../constants/message";
import { useFieldContext } from "../utils/form-context";

const errorKeySchema = z.enum(MESSAGE.ERROR);

/** The key of an error the schema gave (an issue) or the action sent (a key). */
const keyOf = (error: unknown) => {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? error.message
      : error;
  return errorKeySchema.safeParse(message).data;
};

/** What the field sets on its control itself. */
type SetHere =
  | "aria-describedby"
  | "aria-invalid"
  | "className"
  | "id"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "required"
  | "value";

type TextFieldProps = Omit<
  ComponentProps<"input"> & ComponentProps<"textarea">,
  SetHere
> & {
  /** Drawn at the input's start on a dark tile; decoration, hidden from screen readers. */
  icon?: ReactNode;
  label: string;
  /** A textarea, for the message itself: it fills the height it is given. */
  multiline?: boolean | undefined;
  /** The error the server sent for this field, a key. */
  serverError?: string | undefined;
};

/**
 * One field of the Message form (allonfire's `AOFTextField`, trimmed): its
 * label, bold, with a red asterisk the screen reader skips (the input says it
 * is required); its tall input bound to the TanStack field, its icon white on
 * a dark tile; and a line kept free under it for its error once a send is
 * tried, so an error moves nothing below. It always sets `name`: the form's
 * `FormData` is what is sent.
 */
export const TextField = ({
  icon,
  label,
  multiline,
  serverError,
  ...props
}: TextFieldProps) => {
  const t = useTranslations("Contact.form.errors");
  const field = useFieldContext<string>();
  const id = useId();
  const errorId = `${id}-error`;
  // The form validates on submit, so a field has no error before a send is tried.
  const error = keyOf(field.state.meta.errors[0]) ?? keyOf(serverError);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  // Text typed or autofilled before hydration sits in the DOM, not in the
  // field: adopt it before React resets the input to the field's value.
  useLayoutEffect(() => {
    const value = ref.current?.value;
    if (value && value !== field.state.value) {
      field.handleChange(value);
    }
  }, [field]);
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      field.handleChange(event.target.value),
    [field]
  );
  const control = {
    ...props,
    "aria-describedby": error ? errorId : undefined,
    "aria-invalid": error ? true : undefined,
    // shadcn's Input, as allonfire's AOFInput wears it.
    className: cn(
      "w-full min-w-0 rounded-lg border border-input bg-transparent px-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
      multiline ? "min-h-40 flex-1 resize-y py-2" : "h-11",
      icon ? "pl-12" : undefined
    ),
    id,
    name: field.name,
    onBlur: field.handleBlur,
    onChange,
    ref,
    required: true,
    value: field.state.value,
  };
  return (
    <div className={cn("flex flex-col gap-2", multiline && "flex-1")}>
      <div className="flex items-baseline gap-1">
        <label className="font-bold" htmlFor={id}>
          {label}
        </label>
        <span aria-hidden="true" className="font-bold text-destructive">
          *
        </span>
      </div>
      <div className={cn("relative", multiline && "flex flex-1 flex-col")}>
        {icon ? (
          <span
            aria-hidden="true"
            className="dark pointer-events-none absolute inset-y-1 left-1 flex w-9 items-center justify-center rounded-sm bg-background text-foreground *:size-5"
          >
            {icon}
          </span>
        ) : null}
        {multiline ? <textarea {...control} /> : <input {...control} />}
      </div>
      <p className="min-h-6 text-destructive text-sm" id={errorId}>
        {error ? t(error) : null}
      </p>
    </div>
  );
};
