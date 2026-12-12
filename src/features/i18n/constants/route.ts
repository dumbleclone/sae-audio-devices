// Relative: the e2e specs import this through routing.ts, and Node resolves no
// `@/` alias there.
import { PWA } from "../../pwa/constants/pwa";

/** The site's root, the same in every language. */
const ROOT = "/";

/**
 * Every page's address: `PATH` is the internal path (the folder under
 * `[locale]`, and what English shows), `IT` what Italian shows.
 */
export const ROUTE = {
  AMPLIFIERS: {
    MODEL: { IT: "/amplificatori/[model]", PATH: "/amplifiers/[model]" },
  },
  CABINETS: {
    MODEL: { IT: "/cabinet/[model]", PATH: "/cabinets/[model]" },
  },
  CONTACT: { IT: "/contatti", PATH: "/contact" },
  HOME: { IT: ROOT, PATH: ROOT },
  LAB: { IT: "/laboratorio", PATH: "/lab" },
  OFFLINE: { IT: PWA.PATH.OFFLINE, PATH: PWA.PATH.OFFLINE },
} as const;
