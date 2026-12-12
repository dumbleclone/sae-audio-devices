import { CATALOG } from "@/features/catalog/constants/catalog";
import {
  type CatalogModel,
  type ModelSlug,
  modelSlugSchema,
} from "../constants/catalog-schema";

/** Typed here, so a slug without a Model, or a misshapen one, fails the build. */
const MODELS: Readonly<Record<ModelSlug, CatalogModel>> = CATALOG.MODEL;

/** One of the site's sections (`CATALOG.SECTION`). */
export type Section = (typeof CATALOG.SECTION)[keyof typeof CATALOG.SECTION];

const sectionOf = (slug: ModelSlug): Section =>
  CATALOG.SECTION_OF[MODELS[slug].kind];

/** The section's Models, in the catalog's order. */
export const modelsInSection = (section: Section) =>
  CATALOG.SLUG.filter((slug) => sectionOf(slug) === section).map((slug) => ({
    kind: MODELS[slug].kind,
    name: MODELS[slug].name,
    slug,
  }));

/** The page of the Model at `slug`, as a `Link` takes it. */
export const modelHref = (slug: ModelSlug) => ({
  params: { model: slug },
  pathname: sectionOf(slug).ROUTE.MODEL.PATH,
});

/**
 * The name a Model's card photo and its page's photo share, so one morphs into
 * the other. Per language, so switching it morphs nothing.
 */
export const modelMorphName = (locale: string, slug: ModelSlug) =>
  `model-${locale}-${slug}`;

/** The Model at `slug`, only when this section lists it. */
export const modelBySlug = (slug: string, section: Section) => {
  const parsed = modelSlugSchema.safeParse(slug);
  if (!(parsed.success && sectionOf(parsed.data) === section)) {
    return;
  }
  return { ...MODELS[parsed.data], slug: parsed.data };
};
