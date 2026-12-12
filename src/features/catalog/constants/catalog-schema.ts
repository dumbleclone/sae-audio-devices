import { z } from "zod";
import { CATALOG } from "./catalog";

export const modelSlugSchema = z.literal(CATALOG.SLUG);
const modelKindSchema = z.enum(CATALOG.KIND);
const specKeySchema = z.enum(CATALOG.SPEC);

/**
 * One photo, named by its media Group and original stem, `cutout` when it is
 * shown as the original's cut-out (`MediaPhoto`).
 */
const photoRefSchema = z.object({
  cutout: z.literal(true).optional(),
  group: z.string(),
  stem: z.string(),
});

const catalogModelSchema = z.object({
  front: photoRefSchema,
  gallery: z
    .array(photoRefSchema.extend({ view: z.enum(CATALOG.VIEW) }))
    .readonly(),
  kind: modelKindSchema,
  name: z.string(),
  specs: z.partialRecord(specKeySchema, z.string()),
});

export type ModelSlug = z.infer<typeof modelSlugSchema>;
export type CatalogModel = z.infer<typeof catalogModelSchema>;
