import { z } from "zod";
import { METADATA } from "./metadata";

/** Whether search engines can index this deployment (production only). */
export const siteIndexingSchema = z.enum(METADATA.INDEXING);

export type SiteIndexing = z.infer<typeof siteIndexingSchema>;

export const colorSchemeSchema = z.enum(METADATA.COLOR_SCHEME);
export type ColorScheme = z.infer<typeof colorSchemeSchema>;

const logoLayoutSchema = z.enum(METADATA.LOGO.LAYOUT);
export type LogoLayout = z.infer<typeof logoLayoutSchema>;

const logoSchemeSchema = z.enum(METADATA.LOGO.SCHEME);
export type LogoScheme = z.infer<typeof logoSchemeSchema>;

const launchOrientationSchema = z.enum(METADATA.LAUNCH.ORIENTATION);
export type LaunchOrientation = z.infer<typeof launchOrientationSchema>;

/** A device's screen in CSS pixels, portrait, and its pixel ratio. */
export type LaunchDevice = (typeof METADATA.LAUNCH.DEVICES)[number];
