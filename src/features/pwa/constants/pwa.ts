// Relative: next.config.ts imports this file, and Node resolves no `@/`
// alias there.
import { UNIT } from "../../../shared/constants/units";

/** Where the site serves the PWA's files. */
const PATH = {
  /** The Offline page, under each language: `/it/offline`, `/en/offline`. */
  OFFLINE: "/offline",
  /** The service worker, generated into `public/` at build. */
  SERVICE_WORKER: "/sw.js",
} as const;

/** What the site's PWA shares: its paths, the worker's file, its toast (allonfire's `PWA`, no install hint). */
export const PWA = {
  /**
   * Under `next dev`, a browser or an installed site can freeze the page's
   * HMR socket in the background (a phone always does) and Next never sees
   * it close: a page hidden longer than this reloads on its return.
   */
  DEV_RESUME: { HIDDEN_MS: 3 * UNIT.MS_PER_SECOND },
  /** A file bigger than this is left to the network (a source map, a huge chunk). */
  LIMIT: { PRECACHE_BYTES: 5 * UNIT.BYTES_PER_MIB },
  /** The worker's file, relative to the repo's root. */
  OUTPUT: `public${PATH.SERVICE_WORKER}`,
  PATH,
  /** Toast ids: one toast each, updated in place as its state changes. */
  TOAST: { OFFLINE: "sae-offline" },
} as const;
