import { ModelDetail } from "@/features/catalog/components/model-detail";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { modelRoute } from "@/features/catalog/utils/model-route";

const route = modelRoute(CATALOG.SECTION.CABINETS);

type Props = PageProps<"/[locale]/cabinets/[model]">;

export const generateStaticParams = route.staticParams;

export const generateMetadata = ({ params }: Props) => route.metadata(params);

const CabinetPage = async ({ params }: Props) => (
  <ModelDetail model={await route.modelOf(params)} />
);

export default CabinetPage;
