import { getTranslations } from "next-intl/server";
import { ServiceCard } from "@/features/catalog/components/service-card";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { ROUTE } from "@/features/i18n/constants/route";
import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { NAV_ICON } from "@/features/navigation/constants/nav-icon";
import { Page } from "@/shared/components/page";
import { PageHeading } from "@/shared/components/page-heading";
import { SectionTitle, TitleText } from "@/shared/components/section-title";

export const generateMetadata = () => pageMetadata(ROUTE.LAB.PATH, "Lab.title");

const LabPage = async () => {
  const t = await getTranslations("Lab");
  return (
    <Page className="overflow-x-clip">
      <div className="mx-auto w-full max-w-3xl">
        <SectionTitle>
          <PageHeading className="text-[clamp(2.25rem,7vw,3.25rem)] sm:text-[clamp(2.25rem,7vw,3.25rem)]">
            <TitleText icon={NAV_ICON.lab}>{t("title")}</TitleText>
          </PageHeading>
        </SectionTitle>
        {/* Rows as tall as the tallest, so every card is the same size. */}
        <ul className="mt-16 grid auto-rows-fr grid-cols-1 gap-16 py-3">
          {CATALOG.SERVICES.map((service, index) => {
            const flipped = index % 2 === 1;
            return (
              <li
                className={flipped ? "reveal-right" : "reveal-left"}
                key={service}
              >
                <ServiceCard
                  className="scroll-mt-[calc(var(--header-height)+1rem)] target:border-primary"
                  flipped={flipped}
                  heading="h2"
                  id={`service-${service}`}
                  service={service}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </Page>
  );
};

export default LabPage;
