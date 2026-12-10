// @module-tag unit
import { WORKER } from "../constants/worker";
import { workerGzipKib } from "../utils/worker-gzip-kib";

describe("the Worker size check", () => {
  it("reads the gzipped size wrangler prints", () => {
    expect(
      workerGzipKib("Total Upload: 13833.20 KiB / gzip: 2295.89 KiB")
    ).toBe(2295.89);
  });

  it("fails loudly when wrangler printed no size", () => {
    expect(() => workerGzipKib("no size here")).toThrow();
  });

  it("is the free plan's 3 MiB", () => {
    expect(WORKER.LIMIT.GZIP_KIB).toBe(3072);
  });
});
