import { SITE } from "@/shared/constants/site";

/**
 * How the Worker mails a Message: from an address on the site's domain, its
 * subject marked. The mailbox it goes to is each Worker's `MAIL_TO`
 * (`wrangler.jsonc`): Sergio's own on prod (docs/brief.md), so it never
 * reaches the browser's code.
 */
export const MAIL = {
  FROM: `sito@${SITE.DOMAIN}`,
  SUBJECT_PREFIX: `[${SITE.DOMAIN}]`,
} as const;
