import { getTranslations } from "next-intl/server";
import { SITE } from "@/shared/constants/site";

const EXTERNAL = { rel: "noopener noreferrer", target: "_blank" } as const;

/** How a visitor reaches Sergio: mail, WhatsApp and the two socials. No forms. */
export const SiteFooter = async () => {
  const t = await getTranslations("Footer");
  return (
    <footer className="flex flex-wrap justify-center gap-6 p-6 text-muted-foreground text-sm">
      <nav aria-label={t("label")} className="contents">
        <a className="hover:text-primary" href={`mailto:${SITE.CONTACT.EMAIL}`}>
          {t("email")}
        </a>
        <a
          className="hover:text-primary"
          href={`https://wa.me/${SITE.CONTACT.WHATSAPP_NUMBER}`}
          {...EXTERNAL}
        >
          {t("whatsapp")}
        </a>
        <a
          className="hover:text-primary"
          href={SITE.SOCIAL.INSTAGRAM}
          {...EXTERNAL}
        >
          {t("instagram")}
        </a>
        <a
          className="hover:text-primary"
          href={SITE.SOCIAL.FACEBOOK}
          {...EXTERNAL}
        >
          {t("facebook")}
        </a>
      </nav>
    </footer>
  );
};
