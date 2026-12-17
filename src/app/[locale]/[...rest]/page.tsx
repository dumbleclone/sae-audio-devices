import { notFound } from "next/navigation";

// Any path under a language that no page claims: the localized 404.
const CatchAllPage = () => {
  notFound();
};

export default CatchAllPage;
