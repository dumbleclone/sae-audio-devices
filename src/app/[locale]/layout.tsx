import type { Metadata, Viewport } from "next";
import { locale } from "next/root-params";
import type { ReactNode } from "react";
import { routing } from "@/features/i18n/routing";
import { layoutMetadata } from "@/features/metadata/utils/app-metadata";
import { baseViewport } from "@/features/metadata/utils/base-metadata";
import { LocaleDocument } from "@/shared/components/locale-document";
import { SiteFooter } from "@/shared/components/site-footer";
import "../globals.css";

export const generateStaticParams = () =>
  routing.locales.map((language) => ({ locale: language }));

export const viewport: Viewport = baseViewport;

export const generateMetadata = async (): Promise<Metadata> =>
  layoutMetadata(await locale());

// The locale comes from next/root-params; src/features/i18n/request.ts 404s
// an unknown one.
const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <LocaleDocument locale={await locale()}>
    {/* The footer under every page, at the screen's bottom on a short one. */}
    <div className="flex min-h-dvh flex-col">
      {children}
      <SiteFooter />
    </div>
  </LocaleDocument>
);

export default LocaleLayout;
