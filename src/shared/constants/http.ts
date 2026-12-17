// Relative: next.config.ts imports this file, and Node resolves no `@/`
// alias there.
import { UNIT } from "./units";

/** The HSTS preload list's minimum age: two years. */
const HSTS_SECONDS = 2 * UNIT.DAYS_PER_YEAR * UNIT.SECONDS_PER_DAY;

/** HTTP names and values the site sends and its tests check. */
export const HTTP = {
  CONTENT_TYPE: {
    JSON: "application/json",
    PNG: "image/png",
    SVG: "image/svg+xml",
  },
  /** Header names, lower-case as a response's `headers()` reports them. */
  HEADER: {
    CACHE_CONTROL: "cache-control",
    CONTENT_TYPE: "content-type",
    REFERRER_POLICY: "referrer-policy",
    SEC_FETCH_SITE: "sec-fetch-site",
    STRICT_TRANSPORT_SECURITY: "strict-transport-security",
    X_CONTENT_TYPE_OPTIONS: "x-content-type-options",
    X_DNS_PREFETCH_CONTROL: "x-dns-prefetch-control",
    X_FRAME_OPTIONS: "x-frame-options",
    X_ROBOTS_TAG: "x-robots-tag",
  },
  STATUS: {
    BAD_REQUEST: 400,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    OK: 200,
    SERVER_ERROR: 500,
  },
  /** Fixed header values. */
  VALUE: {
    DENY: "DENY",
    DNS_PREFETCH_ON: "on",
    /** Two years, subdomains included: the HSTS preload list's minimum. */
    HSTS: `max-age=${HSTS_SECONDS}; includeSubDomains`,
    /** `Cache-Control` that asks the server again on every use. */
    NO_CACHE: "no-cache, no-store, must-revalidate",
    NOINDEX: "noindex",
    NOSNIFF: "nosniff",
    REFERRER_STRICT_ORIGIN: "strict-origin-when-cross-origin",
    SAME_ORIGIN: "same-origin",
  },
} as const;
