import { defineRouting } from "next-intl/routing";

/**
 * Italian is served at `/`, English under `/en` (docs/adr/0002). The proxy
 * picks the language on the first visit from the browser's.
 */
export const routing = defineRouting({
  defaultLocale: "it",
  localePrefix: "as-needed",
  locales: ["it", "en"],
});

export type Locale = (typeof routing.locales)[number];
