"use client";

import { IconWifiOff } from "@tabler/icons-react";
import { useOffline } from "next/offline";
import { useTranslations } from "next-intl";
import { PWA } from "@/features/pwa/constants/pwa";
import { TOAST } from "@/shared/constants/toast";
import { useToast } from "@/shared/hooks/use-toast";

/**
 * allonfire's AOFOfflineBanner with Laura's offline card in SAE's look: while
 * the network is gone, a pill at the top. Next keeps a failed navigation
 * pending and retries it once the connection is back
 * (`experimental.useOffline`), so there is nothing to press; the pill leaves
 * when the network returns. The layout's Toaster draws and announces it.
 */
export const OfflineBanner = () => {
  const t = useTranslations("Common.Offline");
  useToast(
    PWA.TOAST.OFFLINE,
    useOffline() ? (
      <div className="mx-auto flex w-fit items-center gap-3 rounded-xl bg-foreground px-4 py-3 font-sans text-background shadow-lg">
        <IconWifiOff aria-hidden className="size-5 shrink-0" />
        <p className="flex flex-col">
          <span className="font-semibold text-sm">{t("banner.title")}</span>
          <span className="text-background/80 text-xs">
            {t("banner.description")}
          </span>
        </p>
      </div>
    ) : null,
    { ...TOAST.PERSISTENT, position: "top-center" }
  );
  return null;
};
