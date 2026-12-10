import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { Page } from "@/shared/components/page";
import { SaeLogo } from "@/shared/components/sae-logo";
import { SITE } from "@/shared/constants/site";

// Home's path is empty: `og:url` and the canonical land on the root in each
// language, and the layout's title stands alone.
export const generateMetadata = () => pageMetadata("");

const HomePage = async () => {
  const t = await getTranslations("Home");
  return (
    <Page className="min-h-0 flex-1 text-center" layout="centered">
      <SaeLogo className="w-full max-w-md" />
      <h1 className="sr-only">{SITE.NAME}</h1>
      <p className="text-muted-foreground">{t("tagline")}</p>
    </Page>
  );
};

export default HomePage;
