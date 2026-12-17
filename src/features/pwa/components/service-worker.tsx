"use client";

import { useEffect } from "react";
import { Workbox } from "workbox-window";
import { PWA } from "@/features/pwa/constants/pwa";

/**
 * allonfire's AOFServiceWorker: registers `public/sw.js`. The layout passes
 * `enabled` for a production build only: a worker under `next dev` caches
 * HMR files. A new build's worker takes over on the next visit. A failed
 * registration only means no Offline page this visit; it is still reported.
 */
export const ServiceWorker = ({ enabled }: { enabled: boolean }) => {
  useEffect(() => {
    if (enabled && "serviceWorker" in navigator) {
      new Workbox(PWA.PATH.SERVICE_WORKER)
        .register()
        .catch((error: unknown) => reportError(error));
    }
  }, [enabled]);
  return null;
};
