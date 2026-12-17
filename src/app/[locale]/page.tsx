import { IconMailFilled, IconPhoneFilled } from "@tabler/icons-react";
import { getTranslations } from "next-intl/server";
import { env } from "@/environment/environment";
import { ModelGrid } from "@/features/catalog/components/model-grid";
import { ServiceCard } from "@/features/catalog/components/service-card";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { HomeHero } from "@/features/hero/components/home-hero";
import { ROUTE } from "@/features/i18n/constants/route";
import { Link } from "@/features/i18n/navigation";
import { MessageForm } from "@/features/message/components/message-form";
import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { NAV_ICON } from "@/features/navigation/constants/nav-icon";
import { AnchorHeading } from "@/shared/components/anchor-heading";
import { Page } from "@/shared/components/page";
import { SectionTitle, TitleText } from "@/shared/components/section-title";
import { buttonVariants } from "@/shared/components/ui/button";
import { ANCHOR } from "@/shared/constants/anchor";
import { SITE } from "@/shared/constants/site";
import { cn } from "@/shared/utils/cn";

// No title: the layout's stands alone.
export const generateMetadata = () => pageMetadata(ROUTE.HOME.PATH);

/**
 * The story (HomeHero), then the Models, the Lab and Contact, how to reach
 * Sergio: the header menu's order.
 */
const HomePage = async () => {
  const [nav, lab, home, contact, footer] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Lab"),
    getTranslations("Home"),
    getTranslations("Contact"),
    getTranslations("Footer"),
  ]);
  return (
    <main className="flex flex-col">
      <HomeHero />
      {Object.values(CATALOG.SECTION).map((section) => (
        <Page
          aria-labelledby={section.ID}
          as="section"
          className="min-h-0 overflow-x-clip"
          key={section.ID}
        >
          <div className="py-4">
            <SectionTitle>
              <AnchorHeading
                className="reveal text-[clamp(2.25rem,7vw,3.25rem)]"
                id={section.ID}
              >
                <TitleText icon={NAV_ICON[section.ID]}>
                  {nav(section.ID)}
                </TitleText>
              </AnchorHeading>
            </SectionTitle>
            <p className="reveal mt-3 max-w-prose text-muted-foreground">
              <strong className="font-semibold text-foreground">
                {home(`${section.ID}.lead`)}
              </strong>{" "}
              {home(`${section.ID}.body`)}
            </p>
            <ModelGrid section={section} />
          </div>
        </Page>
      ))}
      <Page
        aria-labelledby={ANCHOR.LAB}
        as="section"
        className="min-h-0 overflow-x-clip"
      >
        <div className="py-4">
          <SectionTitle>
            <AnchorHeading
              className="reveal text-[clamp(2.25rem,7vw,3.25rem)]"
              id={ANCHOR.LAB}
            >
              <TitleText icon={NAV_ICON.lab}>{lab("title")}</TitleText>
            </AnchorHeading>
          </SectionTitle>
          <ul className="stagger mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2">
            {CATALOG.SERVICES.slice(0, 2).map((service, index) => (
              <li className="reveal" key={service}>
                <ServiceCard
                  flipped={index === 1}
                  heading="h3"
                  service={service}
                  teaser
                />
              </li>
            ))}
          </ul>
          <Link
            className={cn(
              buttonVariants(),
              "mx-auto mt-8 flex h-11 w-fit gap-2 px-5"
            )}
            href={ROUTE.LAB.PATH}
          >
            <NAV_ICON.lab aria-hidden="true" className="size-5" />
            {home("labLink")}
          </Link>
        </div>
      </Page>
      <Page
        aria-labelledby={ANCHOR.CONTACT}
        as="section"
        className="min-h-0 overflow-x-clip"
      >
        <div className="py-4">
          <SectionTitle>
            <AnchorHeading
              className="reveal text-[clamp(2.25rem,7vw,3.25rem)]"
              id={ANCHOR.CONTACT}
            >
              <TitleText icon={NAV_ICON.contact}>{contact("title")}</TitleText>
            </AnchorHeading>
          </SectionTitle>
          <p className="reveal mt-3 max-w-prose text-muted-foreground">
            {contact("intro")}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-lg">
            <li>
              <a
                className="inline-flex min-h-11 items-center gap-2 hover:text-primary"
                href={SITE.CONTACT.PHONE_URL}
              >
                <IconPhoneFilled
                  aria-hidden="true"
                  className="size-6 shrink-0 text-primary"
                />
                <span className="sr-only">{contact("phone")}</span>
                {SITE.CONTACT.PHONE_LABEL}
              </a>
            </li>
            <li>
              <a
                className="inline-flex min-h-11 items-center gap-2 hover:text-primary"
                href={`mailto:${SITE.CONTACT.EMAIL}`}
              >
                <IconMailFilled
                  aria-hidden="true"
                  className="size-6 shrink-0 text-primary"
                />
                <span className="sr-only">{footer("email")}</span>
                {SITE.CONTACT.EMAIL}
              </a>
            </li>
          </ul>
          <div className="mt-8">
            <MessageForm siteKey={env.NEXT_PUBLIC_BOT_CHECK_SITE_KEY} />
          </div>
        </div>
      </Page>
    </main>
  );
};

export default HomePage;
