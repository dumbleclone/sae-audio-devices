"use client";

import type { ComponentProps } from "react";
import { Button } from "@/shared/components/ui/button";

const reload = () => location.reload();

/**
 * Reloads the address the visitor was opening: the worker serves the Offline
 * page at the address that failed, so a reload is the retry.
 */
export const ReloadButton = (
  props: Omit<ComponentProps<typeof Button>, "onClick" | "type">
) => <Button size="lg" {...props} onClick={reload} type="button" />;
