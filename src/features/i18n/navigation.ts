import { createNavigation } from "next-intl/navigation";
import { ROUTE } from "./constants/route";
import { routing } from "./routing";

/** Locale-aware `Link` and path builder over the site's routing. */
export const { Link, getPathname, usePathname } = createNavigation(routing);

/** What a link or a path builder takes: a path of `ROUTE`, with its params. */
export type AppHref = Parameters<typeof getPathname>[0]["href"];

/**
 * The address of a section of Home. next-intl keeps a `hash` its type does not
 * name, so it is built here, apart from the call that takes it.
 */
export const homeSection = (hash: string) => ({
  hash,
  pathname: ROUTE.HOME.PATH,
});
