"use client";

import { createTranslator, useTranslations } from "next-intl";
import {
  type ErrorBoundaryProps,
  ErrorNotice,
} from "@/features/feedback/components/error-notice";
import { routing } from "@/features/i18n/routing";
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { SiteBody } from "@/shared/components/site-body";
import { ThemeProvider } from "@/shared/components/theme-provider";

/**
 * `GlobalError` replaces the root layout, so no language is known and no
 * next-intl provider runs: Italian text through a plain translator.
 */
const t = createTranslator({
  locale: routing.defaultLocale,
  messages: IT,
  namespace: "Common.Error",
});

/**
 * allonfire's aofErrorPages: `GlobalError` for `global-error.tsx`, with its
 * own `html` and `body`, and `RouteError` for `error.tsx`, inside the
 * language's providers. `retry` re-fetches and re-renders the segment.
 */
export const GlobalError = ({ error, retry }: ErrorBoundaryProps) => (
  <html lang={routing.defaultLocale} suppressHydrationWarning translate="no">
    <SiteBody>
      <ThemeProvider>
        <ErrorNotice error={error} retry={retry} t={t} />
      </ThemeProvider>
    </SiteBody>
  </html>
);

export const RouteError = ({ error, retry }: ErrorBoundaryProps) => (
  <ErrorNotice
    error={error}
    retry={retry}
    t={useTranslations("Common.Error")}
  />
);
