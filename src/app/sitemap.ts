import { env } from "@/environment/environment";
import { METADATA } from "@/features/metadata/constants/metadata";
import { sitemapEntries } from "@/features/metadata/utils/indexed";

const sitemap = () => sitemapEntries([METADATA.PATH.ROOT], env.SITE_URL);

export default sitemap;
