import type { Metadata, Viewport } from "next";
import { locale } from "next/root-params";
import type { ReactNode } from "react";
import { routing } from "@/features/i18n/routing";
import { layoutMetadata } from "@/features/metadata/utils/app-metadata";
import { baseViewport } from "@/features/metadata/utils/base-metadata";
import { KeepSection } from "@/features/navigation/components/keep-section";
import { SiteHeader } from "@/features/navigation/components/site-header";
import { HashSpy } from "@/shared/components/hash-spy";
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
    {/* Header over every page, footer under it, at the bottom on a short one.
        The header takes the top notch, so a page under it pads the plain
        gutter and fills only what is left. */}
    <div className="flex min-h-dvh flex-col">
      {/* Before the header, so it listens before its link can be pressed. */}
      <KeepSection />
      <SiteHeader />
      <HashSpy />
      <div
        className="flex flex-1 flex-col outline-none [--gutter-top:var(--page-gutter)] *:min-h-0 *:flex-1"
        id="content"
        tabIndex={-1}
      >
        {children}
      </div>
      <SiteFooter />
    </div>
  </LocaleDocument>
);

export default LocaleLayout;
