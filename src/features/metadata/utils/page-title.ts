import { SEPARATOR } from "@/shared/constants/separators";

/**
 * A page's tab title: its own, then the site's name. `%s` as the title builds
 * Next's `title.template` for the layout.
 */
export const pageTitle = (title: string, site: string) =>
  `${title}${SEPARATOR.TITLE}${site}`;
