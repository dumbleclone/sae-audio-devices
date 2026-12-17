// @module-tag unit
import { parseMediaManifest } from "@/features/media/utils/media-manifest-schema";

const IMAGE = {
  blurDataUrl: "data:image/webp;base64,AAAA",
  height: 800,
  maxWidth: 1200,
  width: 1200,
  widths: [480, 960, 1200],
};

describe("media manifest", () => {
  it("accepts a valid manifest and rejects a width that is not a number", () => {
    const valid = { groups: { a: { audio: {}, images: { k: IMAGE } } } };
    expect(parseMediaManifest(valid)).toEqual(valid);
    expect(() =>
      parseMediaManifest({
        groups: {
          a: { audio: {}, images: { k: { ...IMAGE, widths: ["x"] } } },
        },
      })
    ).toThrow();
  });

  it("rejects an audio extension outside the list", () => {
    expect(() =>
      parseMediaManifest({
        groups: {
          a: { audio: { k: { ext: "wav" } }, images: {} },
        },
      })
    ).toThrow();
  });
});
