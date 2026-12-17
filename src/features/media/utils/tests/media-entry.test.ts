// @module-tag unit
import { findMediaImageKey, resolveMediaImage } from "../media-entry";

vi.mock("@/features/media/constants/media-manifest.json", () => {
  const entry = {
    blurDataUrl: "data:image/webp;base64,AAAA",
    height: 800,
    maxWidth: 1200,
    width: 1200,
    widths: [480, 960, 1200],
  };
  return {
    default: {
      groups: {
        a: {
          audio: {},
          images: {
            "x-abcdef12": entry,
            "x-cutout-0123abcd": entry,
            "y-11111111": entry,
            "y-22222222": entry,
          },
        },
      },
    },
  };
});

describe("media image keys", () => {
  it("finds the one key of a stem, never a longer stem's", () => {
    expect(resolveMediaImage("a", "x").src).toBe("a/x-abcdef12:1200");
    expect(resolveMediaImage("a", "x-cutout").src).toBe(
      "a/x-cutout-0123abcd:1200"
    );
  });

  it("finds nothing for a stem or a Group the manifest lacks", () => {
    expect(findMediaImageKey("a", "missing")).toBeUndefined();
    expect(findMediaImageKey("missing", "x")).toBeUndefined();
    expect(() => resolveMediaImage("a", "missing")).toThrow("a/missing");
  });

  it("refuses a stem two files share", () => {
    expect(() => findMediaImageKey("a", "y")).toThrow("a/y");
  });
});
