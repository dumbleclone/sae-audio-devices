// @module-tag unit
import { MEDIA } from "@/features/media/constants/media";
import mediaImageLoader from "../media-image-loader";
import { mediaSrc } from "../media-src";

const url = (src: string, width: number) =>
  mediaImageLoader({ quality: 75, src, width });

describe("mediaImageLoader", () => {
  it("snaps up to the next fixed width", () => {
    const src = mediaSrc("bluesmaster", "img-1-abcdef12", 1920);
    expect(url(src, 800)).toBe(
      `${MEDIA.PUBLIC.URL}/bluesmaster/img-1-abcdef12-960.avif`
    );
    expect(url(src, 3840)).toBe(
      `${MEDIA.PUBLIC.URL}/bluesmaster/img-1-abcdef12-1920.avif`
    );
  });

  it("caps at the image's own maximum, which always exists", () => {
    const src = mediaSrc("misc", "fb-img-abcdef12", 696);
    expect(url(src, 960)).toBe(
      `${MEDIA.PUBLIC.URL}/misc/fb-img-abcdef12-696.avif`
    );
    expect(url(src, 480)).toBe(
      `${MEDIA.PUBLIC.URL}/misc/fb-img-abcdef12-480.avif`
    );
  });

  it("rejects a src without its maximum width", () => {
    expect(() => url("misc/fb-img-abcdef12", 480)).toThrow();
  });
});
