"use client";

import { createFormHookContexts } from "@tanstack/react-form";

/**
 * The contexts `useMessageForm` binds its field through; a file of their own
 * so the field and the hook never import each other (allonfire's
 * form-context.ts).
 */
export const { fieldContext, formContext, useFieldContext } =
  createFormHookContexts();
