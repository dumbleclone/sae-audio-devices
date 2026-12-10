import { readFile } from "node:fs/promises";
import { WORKER } from "./constants/worker";
import { workerGzipKib } from "./utils/worker-gzip-kib";

// Fails the build when the Worker would be refused by the free plan:
// `tsx scripts/ci/worker-size.ts <wrangler log>`.
const [logPath] = process.argv.slice(2);
if (logPath === undefined) {
  throw new Error("usage: worker-size.ts <wrangler deploy log>");
}
const size = workerGzipKib(await readFile(logPath, "utf8"));
if (size >= WORKER.LIMIT.GZIP_KIB) {
  console.error(
    `::error title=Worker too large::${size} KiB gzipped, the free plan allows under ${WORKER.LIMIT.GZIP_KIB} KiB`
  );
  process.exit(1);
}
console.log(`Worker: ${size} KiB gzipped, under ${WORKER.LIMIT.GZIP_KIB} KiB`);
