// @module-tag unit
import { PWA } from "@/features/pwa/constants/pwa";
import { offlineFallback } from "../offline-fallback";

const ORIGIN = "https://example.test";
const EN_PAGE = new Response("en");
const IT_PAGE = new Response("it");
const cached = new Map([
  [`/en${PWA.PATH.OFFLINE}`, EN_PAGE],
  [`/it${PWA.PATH.OFFLINE}`, IT_PAGE],
]);

beforeEach(() => {
  globalThis.SAE_PWA = { defaultLanguage: "it", offline: PWA.PATH.OFFLINE };
  vi.stubGlobal("caches", {
    match: async (url: string) => cached.get(url),
  });
});

afterEach(() => {
  globalThis.SAE_PWA = undefined;
  vi.unstubAllGlobals();
});

const failedLoad = (path: string) =>
  offlineFallback({ request: new Request(`${ORIGIN}${path}`) });

describe("offlineFallback", () => {
  it("answers with the Offline page of the URL's language", async () => {
    expect(await failedLoad("/en/cabinet")).toBe(EN_PAGE);
  });

  // Italian is served without a prefix: a URL with no language is Italian.
  it("answers a URL with no language with Italian's", async () => {
    expect(await failedLoad("/cabinet")).toBe(IT_PAGE);
    expect(await failedLoad("/")).toBe(IT_PAGE);
  });

  it("answers nothing before the build's settings are there", async () => {
    globalThis.SAE_PWA = undefined;
    expect(await failedLoad("/en/cabinet")).toBeUndefined();
  });

  // Workbox writes the plugin's source text into sw.js, without its module:
  // a reference to an import would be undefined there.
  it("works from its own source text, as the generated worker runs it", async () => {
    const copy = new Function(`return (${offlineFallback.toString()});`)();
    expect(await copy({ request: new Request(`${ORIGIN}/en/x`) })).toBe(
      EN_PAGE
    );
  });
});
