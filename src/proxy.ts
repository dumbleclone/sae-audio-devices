import createMiddleware from "next-intl/middleware";
import { routing } from "./features/i18n/routing";

// Picks the language: `/` is Italian, `/en` English (docs/adr/0002).
export default createMiddleware(routing);

export const config = {
  // Pages only: files with a dot, Next internals, the API and the generated
  // metadata routes (icons, preview image, with or without a locale) skip the
  // proxy, so bots get the file, not a locale redirect or the 404. A literal:
  // Next reads it statically.
  matcher:
    "/((?!api|_next|(?:[a-z]{2}/)?(?:apple-icon|icon|opengraph-image|twitter-image)(?:-\\w+)?(?:/\\w+)?$|[a-z]{2}/offline$|.*\\..*).*)",
};
