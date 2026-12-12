import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type GenerateSWOptions, generateSW } from "workbox-build";
import { PWA } from "@/features/pwa/constants/pwa";
import { offlineFallback } from "@/features/pwa/utils/offline-fallback";
import { MACOS } from "@/shared/constants/macos";
import { NEXT } from "@/shared/constants/next";

/** What a build needs: the repo's folder, Next's build id, its languages (the default first). */
type ServiceWorkerBuild = {
  buildId: string;
  languages: readonly string[];
  rootDir: string;
};

/**
 * allonfire's Workbox options: precache Next's static files and each
 * language's Offline page; page loads go to the network, the Offline page
 * answering when it fails; nothing else is routed. A new build's worker takes
 * over on the next visit, never mid-session.
 */
const serviceWorkerOptions = ({
  buildId,
  languages,
  rootDir,
}: ServiceWorkerBuild): GenerateSWOptions => ({
  additionalManifestEntries: languages.map((language) => ({
    revision: buildId,
    url: `/${language}${PWA.PATH.OFFLINE}`,
  })),
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  // Next's hashed files: what the worker precaches.
  globDirectory: join(rootDir, NEXT.STATIC.DIR),
  // exFAT's AppleDouble sidecars, a generated image's fonts (read on the
  // server at build; no page loads one), and the font subsets for scripts
  // neither language is written in.
  globIgnores: [
    `**/${MACOS.SIDECAR.PREFIX}*`,
    "**/*.ttf",
    "**/*.woff",
    "**/*-cyrillic-*",
    "**/*-devanagari-*",
  ],
  globPatterns: ["**/*"],
  inlineWorkboxRuntime: true,
  maximumFileSizeToCacheInBytes: PWA.LIMIT.PRECACHE_BYTES,
  modifyURLPrefix: { "": NEXT.STATIC.URL },
  // Starts a page load's request while a sleeping worker wakes up.
  navigationPreload: true,
  runtimeCaching: [
    {
      handler: "NetworkOnly",
      options: { plugins: [{ handlerDidError: offlineFallback }] },
      urlPattern: ({ request }) => request.mode === "navigate",
    },
  ],
  skipWaiting: false,
  sourcemap: false,
  swDest: join(rootDir, PWA.OUTPUT),
});

/** Writes `public/sw.js`, opened with the settings its fallback reads. */
export const buildServiceWorker = async (build: ServiceWorkerBuild) => {
  const options = serviceWorkerOptions(build);
  await generateSW(options);
  const [defaultLanguage = ""] = build.languages;
  const settings = JSON.stringify({
    defaultLanguage,
    offline: PWA.PATH.OFFLINE,
  });
  const source = await readFile(options.swDest, "utf8");
  await writeFile(options.swDest, `self.SAE_PWA = ${settings};\n${source}`);
};
