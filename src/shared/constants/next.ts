/** Where the site serves Next's own files. */
const ROOT = "/_next";

/** Where Next writes its build, relative to the repo's root, and serves it. */
export const NEXT = {
  BUILD: {
    /** The build's id, which the service worker revisions its pages by. */
    ID: ".next/BUILD_ID",
  },
  /** The first segment of every path Next serves itself. */
  ROOT,
  STATIC: {
    /** Next's hashed static files on disk... */
    DIR: ".next/static",
    /** ...and where the site serves them. */
    URL: `${ROOT}/static/`,
  },
} as const;
