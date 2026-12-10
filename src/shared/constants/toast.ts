import type { ExternalToast } from "sonner";

/** Options a toast is sent with, by how it behaves. */
export const TOAST = {
  /** A toast that stays until its sender takes it back: no timeout, no swipe. */
  PERSISTENT: { dismissible: false, duration: Number.POSITIVE_INFINITY },
} as const satisfies Record<string, Omit<ExternalToast, "id">>;
