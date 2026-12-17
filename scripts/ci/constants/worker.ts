import { UNIT } from "@/shared/constants/units";

/** The Cloudflare Worker's limits on the free plan (docs/adr/0004). */
export const WORKER = {
  LIMIT: {
    /** 3 MiB: wrangler refuses a larger gzipped upload on the free plan. */
    GZIP_KIB: 3 * UNIT.KIB_PER_MIB,
  },
} as const;
