import { env } from "@/environment/environment";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { modelHref } from "@/features/catalog/utils/models";
import { ROUTE } from "@/features/i18n/constants/route";
import { sitemapEntries } from "@/features/metadata/utils/indexed";

const sitemap = () =>
  sitemapEntries(
    [
      ROUTE.HOME.PATH,
      ROUTE.LAB.PATH,
      ROUTE.CONTACT.PATH,
      ...CATALOG.SLUG.map(modelHref),
    ],
    env.SITE_URL
  );

export default sitemap;
