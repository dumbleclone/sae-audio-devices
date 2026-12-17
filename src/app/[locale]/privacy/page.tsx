import { IconShieldLockFilled } from "@tabler/icons-react";
import { getTranslations } from "next-intl/server";
import { ROUTE } from "@/features/i18n/constants/route";
import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { Page } from "@/shared/components/page";
import { PageHeading } from "@/shared/components/page-heading";
import { SectionTitle, TitleText } from "@/shared/components/section-title";
import { SITE } from "@/shared/constants/site";

export const generateMetadata = () =>
  pageMetadata(ROUTE.PRIVACY.PATH, "Privacy.title");

/** What happens to a Message's data, in short paragraphs. */
const PrivacyPage = async () => {
  const t = await getTranslations("Privacy");
  return (
    <Page>
      <div className="mx-auto w-full max-w-2xl">
        {/* The Lab page's title: its icon, its words, the red rule. */}
        <SectionTitle>
          <PageHeading display>
            <TitleText icon={IconShieldLockFilled}>{t("title")}</TitleText>
          </PageHeading>
        </SectionTitle>
        <div className="mt-8 flex flex-col gap-4 text-muted-foreground">
          <p>
            {t("controller", {
              email: SITE.CONTACT.EMAIL,
              phone: SITE.CONTACT.PHONE_LABEL,
            })}
          </p>
          <p>{t("collected")}</p>
          <p>{t("use")}</p>
          <p>{t("processors")}</p>
          <p>{t("rights")}</p>
        </div>
      </div>
    </Page>
  );
};

export default PrivacyPage;
