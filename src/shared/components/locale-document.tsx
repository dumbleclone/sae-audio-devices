import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { env } from "@/environment/environment";
import { Toaster } from "@/features/feedback/components/toaster";
import { Pwa } from "@/features/pwa/components/pwa";
import { ThemeColor } from "@/features/theme/components/theme-color";
import { SiteBody } from "@/shared/components/site-body";
import { ThemeProvider } from "@/shared/components/theme-provider";
import { ENV } from "@/shared/constants/env";

/**
 * allonfire's AOFLocaleDocument without what needs a server or is not wanted
 * here (TanStack Query, nuqs, the install hint): the language, the providers
 * every page reads (words, theme), the toaster and the PWA around the pages;
 * the service worker registers in a production build only. `translate="no"`: every
 * language ships, and a browser's machine translation would only rewrite
 * React's DOM under it. `generateStaticParams`, `generateMetadata` and
 * `viewport` stay in the layout file, where Next reads them.
 */
export const LocaleDocument = ({
  children,
  locale,
}: {
  children: ReactNode;
  locale: string;
}) => (
  <html lang={locale} suppressHydrationWarning translate="no">
    <SiteBody>
      <NextIntlClientProvider>
        <ThemeProvider>
          <ThemeColor />
          <Toaster />
          <Pwa enabled={env.NODE_ENV === ENV.NODE.PRODUCTION}>{children}</Pwa>
        </ThemeProvider>
      </NextIntlClientProvider>
    </SiteBody>
  </html>
);
