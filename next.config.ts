import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./src/features/i18n/routing";
import { withLocalizedNotFound } from "./src/features/i18n/utils/with-localized-not-found";
import { MEDIA } from "./src/features/media/constants/media";
import { METADATA } from "./src/features/metadata/constants/metadata";
import { PWA } from "./src/features/pwa/constants/pwa";
import { HTTP } from "./src/shared/constants/http";

/** Sent on every path. */
const SECURITY_HEADERS = [
  { key: HTTP.HEADER.X_FRAME_OPTIONS, value: HTTP.VALUE.DENY },
  { key: HTTP.HEADER.X_CONTENT_TYPE_OPTIONS, value: HTTP.VALUE.NOSNIFF },
  {
    key: HTTP.HEADER.REFERRER_POLICY,
    value: HTTP.VALUE.REFERRER_STRICT_ORIGIN,
  },
  {
    key: HTTP.HEADER.X_DNS_PREFETCH_CONTROL,
    value: HTTP.VALUE.DNS_PREFETCH_ON,
  },
  { key: HTTP.HEADER.STRICT_TRANSPORT_SECURITY, value: HTTP.VALUE.HSTS },
];

/** Only production is indexed; test and local builds tell robots to stay out. */
const indexed = process.env.SITE_INDEXING === METADATA.INDEXING.INDEXED;

/**
 * allonfire's AOFCreateNextConfig, inlined for one app on Workers: no
 * standalone output (OpenNext builds its own), no packages to transpile, and
 * no cacheComponents (every page is pre-rendered).
 */
const config: NextConfig = {
  experimental: {
    /**
     * A navigation the network fails waits and retries once it is back
     * (`useOffline` reads it, for the offline banner), instead of throwing.
     */
    useOffline: true,
  },
  headers: async () => [
    {
      headers: indexed
        ? SECURITY_HEADERS
        : [
            ...SECURITY_HEADERS,
            { key: HTTP.HEADER.X_ROBOTS_TAG, value: HTTP.VALUE.NOINDEX },
          ],
      source: "/(.*)",
    },
    /**
     * The service worker, asked for again on every visit (Next's PWA guide),
     * so a new build's reaches the browser. On Workers the file is a static
     * asset, which `public/_headers` covers; this rule covers `next start`.
     */
    {
      headers: [{ key: HTTP.HEADER.CACHE_CONTROL, value: HTTP.VALUE.NO_CACHE }],
      source: PWA.PATH.SERVICE_WORKER,
    },
    /**
     * Media names carry their content hash, so every cache keeps a file a
     * year. `public/_headers` sets it on Workers; this rule covers `next start`.
     */
    {
      headers: [{ key: HTTP.HEADER.CACHE_CONTROL, value: MEDIA.CACHE.CONTROL }],
      source: `${MEDIA.PUBLIC.URL}/:path*`,
    },
  ],
  /**
   * Every picture is a pre-sized AVIF in `public/media` (docs/adr/0001): the loader names
   * the file, and next/image asks only for the widths that exist.
   */
  images: {
    deviceSizes: [...MEDIA.SIZE.WIDTHS_PX],
    imageSizes: [...MEDIA.SIZE.WIDTHS_PX],
    loader: "custom",
    loaderFile: "./src/features/media/utils/media-image-loader.ts",
  },
  /** Dev only: every browser `console.*` call shows in the `next dev` terminal. */
  logging: { browserToTerminal: true },
  /** Drops `X-Powered-By: Next.js`, which only tells an attacker the stack. */
  poweredByHeader: false,
  /** Memoizes components and hooks at build time. */
  reactCompiler: true,
  /** Type-checks `<Link href>` against the real routes. */
  typedRoutes: true,
};

export default createNextIntlPlugin("./src/features/i18n/request.ts")(
  withLocalizedNotFound(config, { routing })
);

// Cloudflare bindings in `next dev` (OpenNext's getting-started guide).
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();
