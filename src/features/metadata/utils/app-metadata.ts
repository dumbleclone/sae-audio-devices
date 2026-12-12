import type { Metadata } from "next";
import {
  createTranslator,
  hasLocale,
  type MessageKeys,
  type Messages,
  type NestedKeyOf,
} from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { cache } from "react";
import { env } from "@/environment/environment";
import { type AppHref, getPathname } from "@/features/i18n/navigation";
import { type Locale, routing } from "@/features/i18n/routing";
import EN from "@/features/i18n/translations/en.json" with { type: "json" };
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { METADATA } from "@/features/metadata/constants/metadata";
import { SITE } from "@/shared/constants/site";
import { baseMetadata } from "./base-metadata";
import { alternatesFor } from "./indexed";
import { pageTitle } from "./page-title";

const TRANSLATIONS = { en: EN, it: IT } as const satisfies Record<
  Locale,
  typeof IT
>;

/**
 * A routed language, or Italian: Next collects an image's metadata at build
 * with a placeholder for `[locale]`.
 */
const languageOf = (locale: string): Locale =>
  hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;

/**
 * The `Metadata` words without next-intl's request config: an image file is
 * a Route Handler, where `getTranslations` is not available.
 */
export const metadataText = (locale: string) => {
  const language = languageOf(locale);
  return createTranslator({
    locale: language,
    messages: TRANSLATIONS[language],
    namespace: "Metadata",
  });
};

/** Cached per request, so a render builds it once however often it is read. */
const siteBaseMetadata = cache((locale: string) =>
  baseMetadata(languageOf(locale), env.SITE_INDEXING)
);

/**
 * A page's `openGraph`: the layout's, with `og:url` on the page's public
 * address (the layout's `"./"` resolves to the route Next renders, not the
 * path next-intl serves without a prefix). Spread from the base: Next
 * replaces `openGraph` whole.
 * @internal
 */
export const pageOpenGraph = (path: AppHref, locale: string) => ({
  ...siteBaseMetadata(locale).openGraph,
  url: getPathname({ href: path, locale: languageOf(locale) }),
});

/**
 * allonfire's `aofAppMetadata` bound to SAE: the root layout's whole
 * `Metadata`. SAE is indexed, so it also carries Home's canonical and
 * language alternates.
 */
export const layoutMetadata = (locale: string): Metadata => ({
  ...siteBaseMetadata(locale),
  alternates: alternatesFor(
    METADATA.PATH.ROOT,
    languageOf(locale),
    env.SITE_URL
  ),
  description: metadataText(locale)("description"),
  metadataBase: new URL(env.SITE_URL),
  title: { default: SITE.NAME, template: pageTitle("%s", SITE.NAME) },
});

/** A page's link preview, canonical and language alternates. */
const addressMetadata = (path: AppHref, locale: Locale): Metadata => ({
  alternates: alternatesFor(path, locale, env.SITE_URL),
  openGraph: pageOpenGraph(path, locale),
});

/**
 * A page's metadata: its address, and its title as a translation's full key
 * (`"Cabinet.title"`), read in the request's language. No title, and the
 * layout's stands alone, as on Home.
 */
export const pageMetadata = async (
  path: AppHref,
  title?: MessageKeys<Messages, NestedKeyOf<Messages>>
): Promise<Metadata> => {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  return {
    ...addressMetadata(path, locale),
    ...(title && { title: t(title) }),
  };
};

/** A Model's page: its name is its title, the same in every language. */
export const modelMetadata = async (
  path: AppHref,
  name: string
): Promise<Metadata> => ({
  ...addressMetadata(path, await getLocale()),
  title: name,
});
