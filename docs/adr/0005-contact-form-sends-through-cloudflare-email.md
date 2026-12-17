# The contact form sends through Cloudflare Email

**Status:** decided 2026-12-11, built 2026-12-17, the day `sae-audio.it` moved
to Cloudflare, and live on prod the same day (0.3.0). Both Workers bind
`EMAIL`, from `sae-audio.it` onboarded in Email Sending
(`docs/guides/deployment.md`, The domain); a send that fails ends in the error
toast, which points to the email and the phone.

A visitor fills name, email, subject and message, presses Send and reads
"Message sent" (Sergio's own document asks for the subject, `docs/content.md`):

- the form is TanStack Form (as in allonfire), validated with zod on both sides;
- a Route Handler, `/api/message`, sends it with the Worker's `send_email` binding to Sergio's
  verified address, from an address on `sae-audio.it`, with `replyTo` set to the
  visitor;
- Cloudflare Turnstile and a hidden trap field keep bots out;
- nothing is stored, so a failed send says so and points to the email and the
  phone, both over the form.

## As built

- The form is always shown, with no flag: a send that fails says so in the
  visitor's language and points to the other ways.
- The form posts its `FormData` through `useActionState`, as allonfire's forms
  do; no TanStack Query. The answer raises the toast in an effect (allonfire's
  `useToastThenList`), and a send that gets no answer at all counts as failed.
- It posts with a plain `fetch` to a Route Handler, where allonfire's forms
  call a Server Action. With `experimental.useOffline` Next replays an action
  whose request fails, for as long as it fails: the form never heard of the
  failure, and one press posted about a thousand times in ten seconds. A
  request that drops after it arrived would also mail twice. The handler makes
  the same-site check a Server Action would have made.
- Send is disabled until the page is hydrated: only JavaScript can get
  Turnstile's token, so a post without it could never pass.
- Turnstile is loaded by a script tag of the form's own, which tries again
  after a failed load (`next/script` does not), and rendered explicitly on
  every mount; no package.
- Env keys are named by purpose, not vendor: `NEXT_PUBLIC_BOT_CHECK_SITE_KEY`
  (a GitHub variable) and `BOT_CHECK_SECRET_KEY` (a Worker secret, set once
  with `pnpm env:file wrangler-secret`).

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
- The Route Handler is the first thing the Worker does beyond the localized 404;
  ADR 0004 is amended for it, and the 3 MiB gzip limit still holds.
- This leaves allonfire's approach (Resend and Brevo over HTTP with failover),
  which is far more than one form needs.

## Not picked, still sound

**Resend, with the same form.** Take it if visitors must get a confirmation
mail, or the domain's DNS cannot move to Cloudflare. Free for 3,000 mails a
month and 100 a day when checked (third-party summaries: confirm on Resend's
pricing page). It needs a verified sending domain and a secret key in the
Worker. allonfire adds Brevo as a second provider; its docs note that Brevo
deactivates a key left idle for 90 days, so it needs a keep-alive.

**`mailto:` only.** What the site did before the form: no code, no account, nothing to
break. It opens the visitor's mail app, which does nothing for many webmail
users, and it leaves the address open to scrapers.
