import { readFile } from "node:fs/promises";
import { routing } from "@/features/i18n/routing";
import { NEXT } from "@/shared/constants/next";
import { buildServiceWorker } from "./utils/build-service-worker";

// `tsx scripts/pwa/build-service-worker.ts`, run by `pnpm build` after
// `next build` (allonfire's `pwa:build`): writes `public/sw.js`, before
// OpenNext copies `public/` into the Worker's assets. The default language
// comes first: its Offline page answers a URL with no language.
const rootDir = process.cwd();
const buildId = (await readFile(NEXT.BUILD.ID, "utf8")).trim();
await buildServiceWorker({
  buildId,
  languages: [
    routing.defaultLocale,
    ...routing.locales.filter((locale) => locale !== routing.defaultLocale),
  ],
  rootDir,
});
