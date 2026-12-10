import { type ReactElement, useEffect, useRef } from "react";
import { type ExternalToast, toast } from "sonner";

/**
 * allonfire's useAOFToast: shows `content` as the toast `id` while it is not
 * null, updated in place on every render, and dismisses it once null or
 * unmounted. Sent a frame late: Sonner's toaster starts listening in an
 * effect, so on a page still hydrating a toast sent sooner is lost.
 * Dismisses only a toast it sent.
 */
export const useToast = (
  id: string,
  content: ReactElement | null,
  options: Omit<ExternalToast, "id">
) => {
  const sent = useRef<boolean>(false);
  useEffect(() => {
    if (content === null) {
      if (sent.current) {
        toast.dismiss(id);
        sent.current = false;
      }
      return;
    }
    const frame = requestAnimationFrame(() => {
      sent.current = true;
      // A custom toast spans the toaster, so narrower content centres itself.
      toast.custom(() => content, {
        ...options,
        id,
        style: { height: "auto", left: 0, right: 0, ...options.style },
      });
    });
    return () => cancelAnimationFrame(frame);
  });
  useEffect(
    () => () => {
      if (sent.current) {
        toast.dismiss(id);
      }
    },
    [id]
  );
};
