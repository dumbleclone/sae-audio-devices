# The contact form sends through Cloudflare Email

**Status:** decided 2026-12-11, not built. Until it is, contact is by phone,
WhatsApp, the `mailto:` link and the socials.

A visitor fills name, email, subject and message, presses Send and reads
"Message sent" (Sergio's own document asks for the subject, `docs/content.md`):

- the form is TanStack Form (as in allonfire), validated with zod on both sides;
- a Server Action sends it with the Worker's `send_email` binding to Sergio's
  verified address, from an address on `sae-audio.it`, with `replyTo` set to the
  visitor;
- Cloudflare Turnstile and a hidden trap field keep bots out;
- nothing is stored, so a failed send says so and offers WhatsApp and the phone.

## Why

- No API key: nothing expires, leaks or needs rotating.
- Free. Sends to verified destination addresses are free on every plan and do
  not count toward the daily sending limit. Burst limits still apply; Cloudflare
  publishes no number for them
  ([pricing](https://developers.cloudflare.com/email-service/platform/pricing/),
  [limits](https://developers.cloudflare.com/email-service/platform/limits/)).
- No new vendor beside the one that hosts the site.

## What it needs first

- `sae-audio.it`, with its DNS on Cloudflare and onboarded to Email Service.
- The destination address verified: its owner clicks a link once.
- Email Routing, also free, to forward `info@sae-audio.it` to Sergio. His
  replies then leave from his own address; answering as `info@` needs an SMTP
  provider.

## Consequences

- The visitor gets no "we got your message" mail: on Workers Free the binding
  reaches verified addresses only.
- The Server Action is the first thing the Worker does beyond the localized 404,
  so ADR 0004 is amended when this is built. Check the 3 MiB gzip limit then.
- This leaves allonfire's approach (Resend and Brevo over HTTP with failover),
  which is far more than one form needs.

## Not picked, still sound

**Resend, with the same form.** Take it if visitors must get a confirmation
mail, or the domain's DNS cannot move to Cloudflare. Free for 3,000 mails a
month and 100 a day when checked (third-party summaries: confirm on Resend's
pricing page). It needs a verified sending domain and a secret key in the
Worker. allonfire adds Brevo as a second provider; its docs note that Brevo
deactivates a key left idle for 90 days, so it needs a keep-alive.

**`mailto:` only.** What the site does today: no code, no account, nothing to
break. It opens the visitor's mail app, which does nothing for many webmail
users, and it leaves the address open to scrapers.
