import { defineRouting } from "next-intl/routing";
import { ROUTE } from "./constants/route";

const { AMPLIFIERS, CABINETS, CONTACT, HOME, LAB, OFFLINE } = ROUTE;

/** One route's address in each language, as `pathnames` takes it. */
const addresses = <En extends string, It extends string>({
  IT,
  PATH,
}: {
  IT: It;
  PATH: En;
}) => ({ en: PATH, it: IT });

/**
 * Italian is served at `/`, English under `/en` (docs/adr/0002). The proxy
 * picks the language on the first visit from the browser's, and rewrites each
 * language's address (`ROUTE`) to the page's folder.
 */
export const routing = defineRouting({
  defaultLocale: "it",
  localePrefix: "as-needed",
  locales: ["it", "en"],
  pathnames: {
    [AMPLIFIERS.MODEL.PATH]: addresses(AMPLIFIERS.MODEL),
    [CABINETS.MODEL.PATH]: addresses(CABINETS.MODEL),
    [CONTACT.PATH]: addresses(CONTACT),
    [HOME.PATH]: addresses(HOME),
    [LAB.PATH]: addresses(LAB),
    [OFFLINE.PATH]: addresses(OFFLINE),
  },
});

export type Locale = (typeof routing.locales)[number];
