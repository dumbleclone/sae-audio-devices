/** wrangler's size line: `Total Upload: 13833.20 KiB / gzip: 2295.89 KiB`. */
const GZIP_SIZE = /gzip: ([\d.]+) KiB/;

/** The gzipped Worker size, in KiB, from a wrangler deploy log. */
export const workerGzipKib = (log: string): number => {
  // Split keeps the capture group: [before, size, after], or [log] on no match.
  const [, size] = log.split(GZIP_SIZE);
  if (size === undefined) {
    throw new Error("wrangler printed no `gzip: <n> KiB` size line");
  }
  return Number(size);
};
