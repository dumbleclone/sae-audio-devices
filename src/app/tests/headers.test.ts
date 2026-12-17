// @module-tag unit
// @vitest-environment node
import { readFile } from "node:fs/promises";
import { MEDIA } from "@/features/media/constants/media";
import { HTTP } from "@/shared/constants/http";

const headers = await readFile(
  new URL("../../../public/_headers", import.meta.url),
  "utf8"
);

/** The header lines `public/_headers` gives a path pattern. */
const rulesFor = (pattern: string) => {
  const lines = headers.split("\n");
  const start = lines.indexOf(pattern);
  const end = lines.findIndex((line, i) => i > start && !line.startsWith(" "));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .map((line) => line.trim());
};

describe("public/_headers", () => {
  it("keeps every media file a year, as its hashed name allows", () => {
    // Header names are case-insensitive; `_headers` writes them capitalised.
    expect(
      rulesFor(`${MEDIA.PUBLIC.URL}/*`).map((rule) => rule.toLowerCase())
    ).toContain(`${HTTP.HEADER.CACHE_CONTROL}: ${MEDIA.CACHE.CONTROL}`);
  });
});
