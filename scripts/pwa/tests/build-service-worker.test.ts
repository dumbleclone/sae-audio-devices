// @module-tag unit
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PWA } from "@/features/pwa/constants/pwa";
import { NEXT } from "@/shared/constants/next";
import { buildServiceWorker } from "../utils/build-service-worker";

const BUILD_ID = "build-123";
const CHUNK_DIR = "chunks";
const CHUNK = `${CHUNK_DIR}/app.js`;
/** exFAT's AppleDouble sidecar of the chunk. */
const SIDECAR = "._app.js";
let rootDir = "";

beforeEach(async () => {
  rootDir = await mkdtemp(join(tmpdir(), "sae-pwa-"));
  const staticDir = join(rootDir, NEXT.STATIC.DIR);
  await mkdir(join(staticDir, CHUNK_DIR), { recursive: true });
  await mkdir(dirname(join(rootDir, PWA.OUTPUT)));
  await writeFile(join(staticDir, CHUNK), "console.log(1);");
  await writeFile(join(staticDir, CHUNK_DIR, SIDECAR), "junk");
});

afterEach(() => rm(rootDir, { force: true, recursive: true }));

const worker = async () => {
  await buildServiceWorker({
    buildId: BUILD_ID,
    languages: ["it", "en"],
    rootDir,
  });
  return readFile(join(rootDir, PWA.OUTPUT), "utf8");
};

describe("buildServiceWorker", () => {
  it("opens the worker with the settings its fallback reads", async () => {
    expect(
      (await worker()).startsWith(
        `self.SAE_PWA = {"defaultLanguage":"it","offline":"${PWA.PATH.OFFLINE}"};`
      )
    ).toBe(true);
  });

  it("precaches Next's static files and each language's Offline page", async () => {
    const source = await worker();
    expect(source).toContain(`${NEXT.STATIC.URL}${CHUNK}`);
    expect(source).not.toContain(SIDECAR);
    expect(source).toContain(`"/it${PWA.PATH.OFFLINE}"`);
    expect(source).toContain(`"/en${PWA.PATH.OFFLINE}"`);
    expect(source).toContain(BUILD_ID);
  });

  it("routes page loads to the network with the Offline page on failure", async () => {
    expect(await worker()).toContain(".defaultLanguage");
  });

  it("preloads page loads while the worker starts", async () => {
    expect(await worker()).toContain("navigationPreload");
  });
});
