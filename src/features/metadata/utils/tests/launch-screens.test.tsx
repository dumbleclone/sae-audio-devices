// @module-tag unit
// @vitest-environment node
import { pngSize } from "@/features/image/components/tests/png-size";
import { METADATA } from "@/features/metadata/constants/metadata";
import type {
  ColorScheme,
  LaunchOrientation,
} from "@/features/metadata/constants/metadata-schema";
import { HTTP } from "@/shared/constants/http";
import { launchScreenRoute } from "../launch-screen-route";
import {
  launchScreenFile,
  launchScreenLinks,
  launchScreenVariants,
} from "../launch-screens";

const DEVICE = { height: 844, ratio: 3, width: 390 } as const;
const VARIANTS_PER_DEVICE = 4;
const variantOf = (orientation: LaunchOrientation, scheme: ColorScheme) =>
  launchScreenVariants([DEVICE]).find(
    (v) => v.orientation === orientation && v.scheme === scheme
  );
const { LANDSCAPE, PORTRAIT } = METADATA.LAUNCH.ORIENTATION;
const { DARK, LIGHT } = METADATA.COLOR_SCHEME;
const mark = vi.fn((edge: number) => (
  <div style={{ height: edge, width: edge }} />
));
const image = vi.fn((_scheme: ColorScheme) => ({ ground: "#123456", mark }));

describe("launch screens", () => {
  it("lists each device size once", () => {
    const keys = METADATA.LAUNCH.DEVICES.map(
      ({ height, ratio, width }) => `${width}x${height}@${ratio}`
    );
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("gives every device a portrait and a landscape screen in each scheme", () => {
    expect(launchScreenVariants([DEVICE])).toHaveLength(VARIANTS_PER_DEVICE);
    expect(variantOf(PORTRAIT, LIGHT)).toMatchObject({
      pixelHeight: DEVICE.height * DEVICE.ratio,
      pixelWidth: DEVICE.width * DEVICE.ratio,
    });
    expect(variantOf(LANDSCAPE, LIGHT)).toMatchObject({
      pixelHeight: DEVICE.width * DEVICE.ratio,
      pixelWidth: DEVICE.height * DEVICE.ratio,
    });
  });

  it("keeps device-width the portrait width in landscape, as iOS reports it", () => {
    const landscapeDark = variantOf(LANDSCAPE, DARK);
    if (!landscapeDark) {
      throw new Error("no landscape dark variant");
    }
    const link = launchScreenLinks().find(({ url }) =>
      url.endsWith(launchScreenFile(landscapeDark))
    );
    expect(link).toEqual({
      media: `(device-width: ${DEVICE.width}px) and (device-height: ${DEVICE.height}px) and (-webkit-device-pixel-ratio: ${DEVICE.ratio}) and (orientation: ${LANDSCAPE}) and (prefers-color-scheme: ${DARK})`,
      url: `${METADATA.PATH.LAUNCH_SCREEN}/${launchScreenFile(landscapeDark)}`,
    });
  });

  it("builds every linked screen, the mark at its share of the short edge", async () => {
    const route = launchScreenRoute(image);
    const files = (await route.generateStaticParams()).map(
      ({ screen }) => `${METADATA.PATH.LAUNCH_SCREEN}/${screen}`
    );
    // Both lists come from the same variants, in the same order.
    expect(files).toEqual(launchScreenLinks().map(({ url }) => url));

    const portrait = variantOf(PORTRAIT, LIGHT);
    if (!portrait) {
      throw new Error("no portrait light variant");
    }
    const response = await route.GET(new Request("https://x.test"), {
      params: Promise.resolve({ screen: launchScreenFile(portrait) }),
    });
    expect(image).toHaveBeenCalledWith(LIGHT);
    expect(mark).toHaveBeenCalledWith(
      portrait.pixelWidth * METADATA.LAUNCH.MARK_SHARE
    );
    expect(response.headers.get(HTTP.HEADER.CONTENT_TYPE)).toBe(
      HTTP.CONTENT_TYPE.PNG
    );
    expect(await pngSize(response)).toEqual({
      height: portrait.pixelHeight,
      width: portrait.pixelWidth,
    });
  });
});
