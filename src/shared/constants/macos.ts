/** What macOS leaves on a non-Apple volume (the repo sits on exFAT). */
export const MACOS = {
  /** The prefix of the `._name` AppleDouble twin macOS writes beside a file. */
  SIDECAR: { PREFIX: "._" },
} as const;
