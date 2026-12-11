/** Who the site is for and how a visitor reaches Sergio. */
export const SITE = {
  CONTACT: {
    /**
     * On the site's domain, forwarded to Sergio's own mailbox by Cloudflare
     * Email Routing (docs/guides/deployment.md, Before going live).
     */
    EMAIL: "info@sae-audio.it",
    /** Sergio's mobile, also his WhatsApp, as wa.me wants it: no + or spaces. */
    WHATSAPP_NUMBER: "393289231104",
  },
  NAME: "SAE Audio Devices",
  /** The link-preview image's alt, as allonfire's apps keep one per app. */
  SHARE_IMAGE_ALT: "The SAE Audio Devices logo",
  SOCIAL: {
    FACEBOOK: "https://www.facebook.com/SAEamplification",
    INSTAGRAM: "https://www.instagram.com/sae_audiodevices",
  },
  /** Android's opening screen writes this under the logo, which says SAE. */
  SPLASH_NAME: "Audio Devices",
  /** Where SAE works: the zone dates and times are shown in. */
  TIME_ZONE: "Europe/Rome",
} as const;
