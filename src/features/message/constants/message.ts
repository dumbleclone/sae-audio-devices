import type { Messages } from "next-intl";
import { UNIT } from "@/shared/constants/units";

/** Where Cloudflare's bot check (Turnstile) is served and asked. */
const BOT_CHECK_URL = "https://challenges.cloudflare.com/turnstile/v0/";

/** A field error's key under `Contact.form.errors`. */
type ErrorKey = keyof Messages["Contact"]["form"]["errors"];

/** What a Message is made of and how sending one ends. */
export const MESSAGE = {
  BOT_CHECK: {
    /** Explicit: the form renders the widget itself, on every mount. */
    SCRIPT_URL: `${BOT_CHECK_URL}api.js?render=explicit`,
    TIMEOUT: {
      /** How long a send waits for the check's token before posting without one. */
      TOKEN_MS: 15 * UNIT.MS_PER_SECOND,
      /**
       * How long siteverify has to answer. Shorter than a send's wait for its
       * answer, so a Message is not mailed after the visitor was told it failed.
       */
      VERIFY_MS: 10 * UNIT.MS_PER_SECOND,
    },
    VERIFY_URL: `${BOT_CHECK_URL}siteverify`,
  },
  /** Each field error, as the key of its translation. */
  ERROR: {
    EMAIL: "email",
    REQUIRED: "required",
    TOO_LONG: "tooLong",
    TOO_SHORT: "tooShort",
  } as const satisfies Record<string, ErrorKey>,
  /** The form's field names, as its `FormData` carries them. */
  FIELD: {
    /** Written by the bot check's own script into the form. */
    BOT_CHECK: "cf-turnstile-response",
    EMAIL: "email",
    /** The page's language, which the mail names. */
    LOCALE: "locale",
    MESSAGE: "message",
    NAME: "name",
    SUBJECT: "subject",
    /**
     * Hidden from people: only a bot fills it. A name no browser or password
     * manager autofills, which would drop a real Message.
     */
    TRAP: "sae-leave-empty",
  },
  /** Characters, counted after trimming. */
  LIMIT: {
    MESSAGE: { MAX: 5000, MIN: 10 },
    NAME: { MAX: 100 },
    SUBJECT: { MAX: 150 },
  },
  SEND: {
    /** Where the form posts a Message. */
    PATH: "/api/message",
    TIMEOUT: {
      /** How long a posted Message waits for its answer before it counts as failed. */
      ANSWER_MS: 30 * UNIT.MS_PER_SECOND,
    },
  },
  STATUS: {
    FAILED: "failed",
    IDLE: "idle",
    INVALID: "invalid",
    SENT: "sent",
  },
} as const;
