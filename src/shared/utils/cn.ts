import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names, the later Tailwind class winning a conflict. */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
