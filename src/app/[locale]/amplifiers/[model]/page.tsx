import { ModelDetail } from "@/features/catalog/components/model-detail";
import { CATALOG } from "@/features/catalog/constants/catalog";
import { modelRoute } from "@/features/catalog/utils/model-route";

const route = modelRoute(CATALOG.SECTION.AMPLIFIERS);

type Props = PageProps<"/[locale]/amplifiers/[model]">;

export const generateStaticParams = route.staticParams;

export const generateMetadata = ({ params }: Props) => route.metadata(params);

const AmplifierPage = async ({ params }: Props) => (
  <ModelDetail model={await route.modelOf(params)} />
);

export default AmplifierPage;
