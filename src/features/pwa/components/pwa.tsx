import type { ReactNode } from "react";
import { DevResume } from "./dev-resume";
import { OfflineBanner } from "./offline-banner";
import { ServiceWorker } from "./service-worker";

/**
 * allonfire's AOFPwa without the install hint (decided 2026-12-10): the
 * page, the offline banner and the service worker.
 */
export const Pwa = ({
  children,
  enabled,
}: {
  children: ReactNode;
  /** Registers the service worker: a production build only. */
  enabled: boolean;
}) => (
  <>
    {children}
    <OfflineBanner />
    <ServiceWorker enabled={enabled} />
    {enabled ? null : <DevResume />}
  </>
);
