import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { imageConfigDefault } from "next/dist/shared/lib/image-config";
import { defineConfig } from "vitest/config";
import { MEDIA } from "./src/features/media/constants/media";
import { VITEST } from "./src/shared/constants/vitest";
import nodeConfig from "./vitest.config";

// `mergeConfig` concatenates arrays, so merging would keep the Node config's
// exclusion of browser tests: the Node options are spread instead.
const { exclude = [], ...nodeTest } = nodeConfig.test ?? {};

/**
 * allonfire's browser preset (packages/config/tests/browser): browser tests
 * (`*.browser.test.ts(x)`), one component in a real Chromium and a real
 * WebKit (Safari's engine), driven by Playwright. No Next server runs here:
 * Server Components and navigation are the e2e tests' job.
 */
export default defineConfig({
  ...nodeConfig,
  // `process.env` exists only in Node: next/image gets the image config
  // Next's build would inline (allonfire's aofAppBrowserVitest).
  define: {
    "process.env": JSON.stringify({
      __NEXT_IMAGE_OPTS: {
        ...imageConfigDefault,
        deviceSizes: MEDIA.SIZE.WIDTHS_PX,
        imageSizes: MEDIA.SIZE.WIDTHS_PX,
        loader: "custom",
      },
    }),
  },
  resolve: {
    alias: [
      ...Object.entries(nodeConfig.resolve?.alias ?? {}).map(
        ([find, replacement]) => ({ find, replacement })
      ),
      // next/image as ES modules: its CommonJS entry reaches React as an object.
      {
        find: /^next\/image$/,
        replacement: "next/dist/esm/shared/lib/image-external.js",
      },
      // What `images.loaderFile` makes Next's build do (create-compiler-aliases).
      {
        find: /^next\/dist\/shared\/lib\/image-loader$/,
        replacement: fileURLToPath(
          new URL(
            "./src/features/media/utils/media-image-loader.ts",
            import.meta.url
          )
        ),
      },
    ],
  },
  test: {
    ...nodeTest,
    browser: {
      enabled: true,
      headless: true,
      instances: [{ browser: "chromium" }, { browser: "webkit" }],
      provider: playwright(),
      screenshotFailures: false,
    },
    exclude: exclude.filter((pattern) => pattern !== VITEST.BROWSER.FILES),
    expect: { poll: { timeout: VITEST.BROWSER.TIMEOUT.POLL_MS } },
    include: [`src/${VITEST.BROWSER.FILES}`],
    maxWorkers: VITEST.BROWSER.LIMIT.MAX_WORKERS,
    setupFiles: [
      ...[nodeTest.setupFiles ?? []].flat(),
      "./vitest.browser.setup.ts",
    ],
  },
});
