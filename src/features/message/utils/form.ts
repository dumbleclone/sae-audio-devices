"use client";

import { createFormHook } from "@tanstack/react-form";
import { TextField } from "../components/text-field";
import { fieldContext, formContext } from "./form-context";

/**
 * The Message form's hook (allonfire's `useAOFForm`, ADR 0017 there):
 * TanStack Form with its one field component bound, so `form.AppField` hands
 * its children `field.TextField`.
 */
export const { useAppForm: useMessageForm } = createFormHook({
  fieldComponents: { TextField },
  fieldContext,
  formComponents: {},
  formContext,
});
