import { IconRefresh } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { NoticeFrame } from "@/features/feedback/components/notice-frame";
import { ReloadButton } from "./reload-button";

/**
 * allonfire's AOFOfflineNotice: the Offline page. The service worker
 * precaches it per language and shows it at any address that failed to load
 * for lack of network; its action reloads.
 */
export const OfflineNotice = () => {
  const t = useTranslations("Common.Offline");
  return (
    <NoticeFrame
      action={
        <ReloadButton>
          <IconRefresh aria-hidden />
          {t("retry")}
        </ReloadButton>
      }
      description={t("description")}
      heading={t("title")}
    />
  );
};
