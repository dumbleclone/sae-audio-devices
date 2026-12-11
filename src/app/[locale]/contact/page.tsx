import { getTranslations } from "next-intl/server";
import { ROUTE } from "@/features/i18n/constants/route";
import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { ContactLinks } from "@/shared/components/contact-links";
import { Page } from "@/shared/components/page";
import { PageHeading } from "@/shared/components/page-heading";
import { SITE } from "@/shared/constants/site";

export const generateMetadata = () =>
  pageMetadata(ROUTE.CONTACT.PATH, "Contact.title");

const ContactPage = async () => {
  const t = await getTranslations("Contact");
  return (
    <Page>
      <div className="mx-auto w-full max-w-2xl">
        <PageHeading>{t("title")}</PageHeading>
        <p className="mt-4 text-muted-foreground">{t("intro")}</p>
        <a
          className="mt-8 inline-flex min-h-11 items-center font-heading text-3xl hover:text-primary"
          href={SITE.CONTACT.PHONE_URL}
        >
          {SITE.CONTACT.PHONE_LABEL}
        </a>
        <p className="text-muted-foreground">{t("phoneNote")}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <ContactLinks />
        </div>
      </div>
    </Page>
  );
};

export default ContactPage;
