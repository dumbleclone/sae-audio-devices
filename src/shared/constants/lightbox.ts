/** What every `Lightbox` hands `yet-another-react-lightbox`. */
export const LIGHTBOX = {
  CAROUSEL: { finite: true, padding: 0 },
  /** A pull up or down closes it, as in a phone's own gallery. */
  CONTROLLER: { closeOnPullDown: true, closeOnPullUp: true },
  /**
   * The backdrop from the theme's token. The layer sits under the tooltips
   * (z-50), which name the controls over it.
   */
  STYLES: {
    root: {
      "--yarl__color_backdrop": "var(--background)",
      "--yarl__portal_zindex": "40",
    },
  },
  /** Its own controls replace the library's toolbar and arrows. */
  TOOLBAR: { buttons: [] },
} as const;
