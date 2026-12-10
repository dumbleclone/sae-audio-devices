import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { siteIndexingSchema } from "@/features/metadata/constants/metadata-schema";
import { ENV } from "@/shared/constants/env";

/**
 * Every value is read at build: the pages are pre-rendered
 * (`.env.example` says what each is for).
 */
export const env = createEnv({
  // An empty value reads as unset, so an empty address is refused.
  emptyStringAsUndefined: true,
  // Next inlines `process.env.NEXT_PUBLIC_*` only where it is written.
  experimental__runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
  },
  server: {
    /** Production only: anything else is sent with `X-Robots-Tag: noindex`. */
    SITE_INDEXING: siteIndexingSchema,
    /** The site's own absolute address: metadataBase, sitemap, canonical links. */
    SITE_URL: z.url(),
  },
  /** Read on both sides: Next inlines it in the client bundle. */
  shared: {
    NODE_ENV: z.enum(ENV.NODE),
  },
});
