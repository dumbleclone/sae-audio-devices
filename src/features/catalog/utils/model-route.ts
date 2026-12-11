import { notFound } from "next/navigation";
import { modelMetadata } from "@/features/metadata/utils/app-metadata";
import {
  modelBySlug,
  modelHref,
  modelsInSection,
  type Section,
} from "./models";

type Params = Promise<{ model: string }>;

/**
 * What a section's `[model]` page is made of: its static params, its Model
 * (or the 404, as for another section's slug) and its metadata.
 */
export const modelRoute = (section: Section) => {
  const modelOf = async (params: Params) =>
    modelBySlug((await params).model, section) ?? notFound();

  return {
    metadata: async (params: Params) => {
      const { name, slug } = await modelOf(params);
      return modelMetadata(modelHref(slug), name);
    },
    modelOf,
    staticParams: () =>
      modelsInSection(section).map(({ slug }) => ({ model: slug })),
  };
};
