import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware `Link` and path builder over the site's routing. */
export const { Link, getPathname } = createNavigation(routing);
