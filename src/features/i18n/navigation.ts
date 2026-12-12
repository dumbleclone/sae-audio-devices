import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware `Link` and path builder over the site's routing. */
export const { Link, getPathname, usePathname } = createNavigation(routing);

/** What a link or a path builder takes: a path of `ROUTE`, with its params. */
export type AppHref = Parameters<typeof getPathname>[0]["href"];
