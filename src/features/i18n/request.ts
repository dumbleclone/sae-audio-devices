import { notFound } from "next/navigation";
import { locale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { SITE } from "@/shared/constants/site";
import { type Locale, routing } from "./routing";
import IT from "./translations/it.json" with { type: "json" };

/**
 * One loader per language. `satisfies` fails when a language has no file or
 * its file misses a key Italian has. Italian is the source every other file
 * is checked against, so it is bundled; the rest load on demand.
 */
const TRANSLATIONS = {
  en: async () => (await import("./translations/en.json")).default,
  it: async () => IT,
} as const satisfies Record<Locale, () => Promise<typeof IT>>;

/**
 * next-intl's request config: the root-param locale, a 404 on one not
 * routed, and the time zone every date prints in. next-intl calls the
 * translations `messages`; that key is its API.
 */
export default getRequestConfig(async () => {
  const requested = await locale();
  if (!hasLocale(routing.locales, requested)) {
    notFound();
  }
  return {
    locale: requested,
    messages: await TRANSLATIONS[requested](),
    timeZone: SITE.TIME_ZONE,
  };
});
