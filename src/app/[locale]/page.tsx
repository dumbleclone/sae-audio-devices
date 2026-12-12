import { getTranslations } from "next-intl/server";
import { ModelGrid } from "@/features/catalog/components/model-grid";
import { ServiceCard } from "@/features/catalog/components/service-card";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { HomeHero } from "@/features/hero/components/home-hero";
import { ROUTE } from "@/features/i18n/constants/route";
import { Link } from "@/features/i18n/navigation";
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
 * The story (HomeHero), then the Models, the Lab and how to reach Sergio: the
 * header menu's order.
 */
const HomePage = async () => {
  const [nav, lab, home, contact] = await Promise.all([
    getTranslations("Nav"),
    getTranslations("Lab"),
    getTranslations("Home"),
    getTranslations("Contact"),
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
      <Page aria-labelledby={ANCHOR.CONTACT} as="section" className="min-h-0">
        <div className="flex flex-col items-center py-16 text-center">
          <AnchorHeading className="text-3xl" id={ANCHOR.CONTACT}>
            {contact("title")}
          </AnchorHeading>
          <p className="mt-4 max-w-prose text-muted-foreground">
            {contact("intro")}
          </p>
          <a
            className="mt-8 inline-flex min-h-11 items-center font-heading text-4xl hover:text-primary sm:text-5xl"
            href={SITE.CONTACT.PHONE_URL}
          >
            {SITE.CONTACT.PHONE_LABEL}
          </a>
          <p className="text-muted-foreground text-sm">
            {contact("phoneNote")}
          </p>
          <a
            className="mt-2 inline-flex min-h-11 items-center text-lg hover:text-primary"
            href={`mailto:${SITE.CONTACT.EMAIL}`}
          >
            {SITE.CONTACT.EMAIL}
          </a>
        </div>
      </Page>
    </main>
  );
};

export default HomePage;
