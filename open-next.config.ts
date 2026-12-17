import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is pre-rendered; the cache is read-only (docs/adr/0004).
export default defineCloudflareConfig({
  enableCacheInterception: true,
  incrementalCache: staticAssetsIncrementalCache,
});
