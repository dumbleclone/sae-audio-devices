// @module-tag unit
// @vitest-environment node
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { MEDIA } from "@/features/media/constants/media";
import { METADATA } from "@/features/metadata/constants/metadata";
import { PWA } from "@/features/pwa/constants/pwa";
import { NEXT } from "@/shared/constants/next";
import { config } from "../proxy";

const { PATH } = METADATA;

const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

describe("the language proxy matcher", () => {
  it("routes pages, with and without a language", () => {
    expect(matches(PATH.ROOT)).toBe(true);
    expect(matches("/en")).toBe(true);
    expect(matches("/en/anything")).toBe(true);
  });

  it("leaves files, Next internals and metadata routes to Next", () => {
    for (const url of [
      PATH.FAVICON,
      `${NEXT.STATIC.URL}x.js`,
      `${PATH.ICON}.svg`,
      `${PATH.APPLE_ICON}.png`,
      `/en${PATH.OPENGRAPH_IMAGE}.png`,
      `/it${PATH.TWITTER_IMAGE}`,
      `${PATH.LOGO}/horizontal-auto.svg`,
      `${PATH.MANIFEST_ICON}/small.png`,
      `${PATH.LAUNCH_SCREEN}/1170x2532-dark.png`,
      PATH.MANIFEST,
      PWA.PATH.SERVICE_WORKER,
      `${MEDIA.PUBLIC.URL}/rocker/img-1-abcdef12-480.avif`,
      // The worker precaches each language's Offline page at its own address.
      `/it${PWA.PATH.OFFLINE}`,
      PATH.ROBOTS,
      PATH.SITEMAP,
    ]) {
      expect(matches(url), url).toBe(false);
    }
  });
});
