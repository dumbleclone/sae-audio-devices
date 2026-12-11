import { type Locale, routing } from "../../src/features/i18n/routing";
import { METADATA } from "../../src/features/metadata/constants/metadata";

/** A language's own segment, `/en`, which every language has. */
export const localeSegment = (locale: Locale) => `/${locale}`;

/**
 * Where `path` is served in `locale`: the default language without a prefix,
 * every other under its own (docs/adr/0002).
 */
export const localePath = (locale: Locale, path = "") => {
  if (locale !== routing.defaultLocale) {
    return `${localeSegment(locale)}${path}`;
  }
  return path === "" ? METADATA.PATH.ROOT : path;
};

/**
 * The address of one of `routing.pathnames` in `locale`, as a visitor's
 * address bar shows it, its params filled.
 */
export const address = (
  pathname: keyof typeof routing.pathnames,
  locale: Locale,
  params: Readonly<Record<string, string>> = {}
) => {
  let path: string = routing.pathnames[pathname][locale];
  for (const [name, value] of Object.entries(params)) {
    path = path.replace(`[${name}]`, value);
  }
  return localePath(locale, path === METADATA.PATH.ROOT ? "" : path);
};
