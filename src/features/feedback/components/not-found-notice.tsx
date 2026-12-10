import { IconArrowBackUp } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { Link } from "@/features/i18n/navigation";
import { METADATA } from "@/features/metadata/constants/metadata";
import { buttonVariants } from "@/shared/components/ui/button";
import { NoticeFrame } from "./notice-frame";

/** allonfire's AOFNotFoundNotice: what every 404 shows, with a link back to Home. */
export const NotFoundNotice = () => {
  const t = useTranslations("Common.NotFound");
  return (
    <NoticeFrame
      action={
        <Link
          className={buttonVariants({ size: "lg" })}
          href={METADATA.PATH.ROOT}
        >
          <IconArrowBackUp aria-hidden />
          {t("back")}
        </Link>
      }
      description={t("lost")}
      heading={t("title")}
    />
  );
};
