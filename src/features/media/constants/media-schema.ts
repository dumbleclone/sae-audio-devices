import { z } from "zod";
import { MEDIA } from "@/features/media/constants/media";

const mediaKindSchema = z.enum(MEDIA.KIND);
export type MediaKind = z.infer<typeof mediaKindSchema>;

export const audioExtensionSchema = z.enum(MEDIA.EXTENSION.audio);
export type AudioExtension = z.infer<typeof audioExtensionSchema>;

export const imageExtensionSchema = z.enum(MEDIA.EXTENSION.image);
export type ImageExtension = z.infer<typeof imageExtensionSchema>;
