// @module-tag unit
// @vitest-environment node
import { METADATA } from "@/features/metadata/constants/metadata";
import { HTTP } from "@/shared/constants/http";
import { iconImage } from "../icon-image";
import { pngSize } from "./png-size";

const GROUND = "#123456";

describe("iconImage", () => {
  it("draws the mark at its inset, on an opaque square the icon's size", async () => {
    const mark = vi.fn((markEdge: number) => (
      <div style={{ height: markEdge, width: markEdge }} />
    ));
    const { edge, inset } = METADATA.ICON.APPLE;
    const response = iconImage({ edge, inset }, { ground: GROUND, mark });
    expect(mark).toHaveBeenCalledWith(edge * inset);
    expect(response.headers.get(HTTP.HEADER.CONTENT_TYPE)).toBe(
      HTTP.CONTENT_TYPE.PNG
    );
    expect(await pngSize(response)).toEqual({ height: edge, width: edge });
  });
});
