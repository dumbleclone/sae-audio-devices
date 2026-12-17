import type { routing } from "./routing";

// Types every next-intl API by this site's languages and Italian keys:
// `getLocale()` returns a `Locale`, `t("Footer.x")` fails on a missing key.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof import("./translations/it.json");
  }
}
