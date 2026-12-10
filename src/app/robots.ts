import { env } from "@/environment/environment";
import { robotsFor } from "@/features/metadata/utils/indexed";

const robots = () => robotsFor(env.SITE_INDEXING, env.SITE_URL);

export default robots;
