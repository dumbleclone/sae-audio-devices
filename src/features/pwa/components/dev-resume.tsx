"use client";

import { useEffect } from "react";
import { PWA } from "@/features/pwa/constants/pwa";
import { reloadOnResume } from "@/features/pwa/utils/reload-on-resume";

const dropWorkers = async () => {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.map((entry) => entry.unregister()));
};

/**
 * allonfire's AOFDevResume: keeps `next dev` live on any device. A page that
 * comes back after `PWA.DEV_RESUME.HIDDEN_MS` hidden reloads (its HMR socket
 * is frozen), and a service worker a production build left on this address
 * is dropped, since it would serve stale files. Every build but production.
 */
export const DevResume = () => {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      dropWorkers().catch((error: unknown) => reportError(error));
    }
    return reloadOnResume({
      hiddenMs: PWA.DEV_RESUME.HIDDEN_MS,
      now: () => Date.now(),
      page: document,
      reload: () => location.reload(),
    });
  }, []);
  return null;
};
