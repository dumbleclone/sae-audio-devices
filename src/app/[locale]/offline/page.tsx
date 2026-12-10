import { pageMetadata } from "@/features/metadata/utils/app-metadata";
import { OfflineNotice } from "@/features/pwa/components/offline-notice";
import { PWA } from "@/features/pwa/constants/pwa";

export const generateMetadata = () =>
  pageMetadata(PWA.PATH.OFFLINE, "Common.Offline.title");

const OfflinePage = () => <OfflineNotice />;

export default OfflinePage;
