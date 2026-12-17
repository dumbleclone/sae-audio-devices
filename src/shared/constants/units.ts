/** Time and size units: a duration or a size is written through these, never as a bare number. */
export const UNIT = {
  BYTES_PER_KB: 1000,
  BYTES_PER_MIB: 1_048_576,
  DAYS_PER_YEAR: 365,
  KIB_PER_MIB: 1024,
  MS_PER_MINUTE: 60_000,
  MS_PER_SECOND: 1000,
  PIXELS_PER_MEGAPIXEL: 1_000_000,
  SECONDS_PER_DAY: 86_400,
} as const;
