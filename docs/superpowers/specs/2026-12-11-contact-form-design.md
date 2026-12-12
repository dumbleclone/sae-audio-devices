# Contact form in Home's Contact section

Date: 2026-12-11. Approved in chat; layout picked from an HTML mockup (A).

## Intent

A visitor writes to Sergio from the site itself. `mailto:` alone does nothing
for the many people who read mail in a browser (Gmail, Outlook web), so Home's
Contact section gains a form: name, email, subject, message, Send. The outcome
is a toast. The standalone Contact page goes: Contact is a section of Home, like
the Amplifiers and Cabinets sections.

## Goals

- The form is always visible. No feature flag.
- Success shows a success toast; any failure shows an error toast that offers
  WhatsApp and a call, so a visitor is never left without a way through.
- No API key anywhere: the Worker sends through its `send_email` binding
  (ADR 0005).
- Works before `sae-audio.it` exists: until the domain is on Cloudflare every
  send fails and ends in the error toast. Nothing changes in code the day the
  domain arrives, only configuration.
- A privacy notice: one line under Send linking a short `/privacy` page.

## Non-goals

- No confirmation mail to the visitor (Workers Free sends to verified
  destinations only).
- Nothing stored: no database, no log of messages.
- No redirect from the old `/contatti`/`/contact` address: the site was never
  public, so it answers the localized 404.
- No socials in the Contact section: they stay in the footer.

## Anti-goals

- A form that looks sent when it was not.
- A secret in the browser bundle.
- A send path a bot can drive without passing Turnstile.

## Approaches

- **Cloudflare `send_email` binding** (picked, ADR 0005): no key, free, same
  vendor as the host.
- Resend over HTTP: needs a secret key and a verified domain anyway; kept in
  ADR 0005 as the fallback if a visitor confirmation mail is ever wanted.
- `mailto:` only: what the site does today; rejected by the user.
- A `CONTACT_FORM=off` flag hiding the form until the domain exists: rejected
  by the user. The form is always there and the error toast covers the gap.

## Design

### Page and navigation

- Delete `src/app/[locale]/contact/page.tsx`, `ROUTE.CONTACT`, its sitemap
  entry, and the header's Contact page link (`main-nav.tsx`, `mobile-nav.tsx`).
  The menu's Contact entry points to Home's `#contact` anchor
  (`ANCHOR.CONTACT`), the way the model sections are reached, and is never
  shown as current, like the model sections' "all" links (builder's call: the
  hash spy rewrites the URL's hash, which the menu does not read).
- Home's Contact section, layout A: from `md` up two columns, left the phone
  (large), the WhatsApp note and the email address, right the form; below `md`
  one column, the form after the contact details. Title and intro as today.
- `ContactLinks` stays in the footer only; its "No forms" comment is updated.

### Form

- TanStack Form through `createFormHook`, as allonfire builds forms
  (`packages/ui/src/features/form`, allonfire ADR 0017): port only what one
  form needs (a text field, a textarea field, a submit button that shows
  pending). The form checks its fields, then hands the browser's own
  `FormData` to the Server Action through `useActionState` inside
  `startTransition`; the `<form>` keeps `action={action}`. No TanStack Query
  (user's call over `useMutation`, matching allonfire: Query is for API data
  there, never forms).
- Every visible word goes through next-intl in `it.json` and `en.json`: labels,
  field errors, toasts, privacy line, privacy page. `/en` reads all of it in
  English.
- Fields, all required: name (≤ 100 characters), email, subject (free text,
  as Sergio's document asks, ≤ 150), message (10 to 5,000). The same limits in
  the browser and the action.
  One zod schema, shared by the client and the Server Action. Field errors show
  under the field, translated, no toast.
- A hidden honeypot field; Cloudflare Turnstile widget before Send.
- On error the form keeps what was typed; on success it clears and the
  Turnstile widget resets.
- Privacy line under Send: "I use your details only to reply. Privacy" with a
  link to `/privacy`.

### Server Action

1. Parse the payload with the shared zod schema; invalid → field errors.
2. Honeypot filled → return success without sending (a bot learns nothing).
3. Verify the Turnstile token at
   `https://challenges.cloudflare.com/turnstile/v0/siteverify` with the secret
   key; not `success` → error.
4. `getCloudflareContext().env.EMAIL.send({ to, from, replyTo, subject, text })`,
   plain text only: subject `[sae-audio.it] <visitor's subject>`, body with
   name, email, the site language used and the message, labelled in Italian
   whatever the visitor's language:
   `to` Sergio's verified address, `from` an address on `sae-audio.it`,
   `replyTo` the visitor. A missing binding, a thrown `Error` with a `code`
   (`E_SENDER_DOMAIN_NOT_AVAILABLE` until the domain exists) or a `TypeError`
   all become error. The code is logged server-side; the browser gets only
   success or error.

The action's answer is its own state (`useActionState`), from which the form
raises the toast; the same outcome is also written in a polite live region
under Send, so a post made before hydration still shows it.

### Toasts

- The existing `Toaster` (`src/features/feedback`) gains allonfire's kind
  colours (AOFToaster): success and error.
- Success: "Message sent". Error: "Sending failed" with WhatsApp and Call
  actions (`SITE.CONTACT.WHATSAPP_URL`, `SITE.CONTACT.PHONE_URL`).

### Privacy page

- `/privacy` (it, en): who handles the data (Sergio Assolari, with the
  phone and `info@sae-audio.it`; no VAT number or address for now, added later
  if Sergio has one: user's call), what the form collects, that it is used only to reply and not
  stored by the site, that it passes through Cloudflare, and the visitor's
  rights. Written by the builder in plain language; Sergio approves the text.
  Linked from the form and the footer. Pre-rendered like every page.

### Configuration

| Value | Kind | Where |
|---|---|---|
| `NEXT_PUBLIC_BOT_CHECK_SITE_KEY` | public | GitHub environment variable; `.env.example` and CI use Cloudflare's always-pass test key `1x00000000000000000000AA` |
| `BOT_CHECK_SECRET_KEY` | secret | Worker secret, set once per environment with `pnpm env:file wrangler-secret` (builder's call: a Worker secret survives deploys, so GitHub never holds it); local copy in `env/.env.test` and `env/.env.production` (`pnpm env:file`); `.dev.vars.example` and CI use the test secret `1x0000000000000000000000000000000AA` |
| `EMAIL` (`send_email`) | binding | added to `wrangler.jsonc` the day `sae-audio.it` is onboarded to Email Service, restricted to Sergio's verified address |
| Destination `sergio74.asso@hotmail.com`, sender on `sae-audio.it` | constants | `SITE.CONTACT`, in clear: the brief (`docs/brief.md`, already public) names it as where `info@` mail goes |

Turnstile widget: one with both `workers.dev` hostnames, created in the
Cloudflare dashboard by Iso, real keys on `test` and `prod` (builder's call,
confirmed). Whether Turnstile accepts a `workers.dev` hostname is not
documented: check when creating it. If refused, both environments keep the
test keys until the domain exists, and swapping them for real ones is a step of
the domain-day checklist, so the site never goes live with always-pass keys.

### Tests

- Unit: the zod schema; the action's branches (invalid, honeypot, Turnstile
  refused, binding missing, send throws, success) with the binding and fetch
  faked.
- Browser (component): the form with the action faked shows the success toast
  and clears; shows the error toast with both actions and keeps the values;
  shows field errors.
- e2e: the menu's Contact entry lands on `#contact`; the real form, filled and
  sent with Turnstile's test keys, ends in the error toast (no binding in
  preview); `/privacy` renders in both languages; `/contatti` is a 404.

### Documents

- ADR 0004 amended: the Worker now also runs the contact Server Action, its
  only work beyond the localized 404. Check the 3 MiB gzip limit.
- ADR 0005: status stays decided; note the form is always shown (no flag) and
  the error toast covers the time before the domain.
- `docs/guides/deployment.md`: Turnstile keys, the secret's path into the
  Worker, and a "day the domain arrives" checklist (onboard to Email Service,
  verify Sergio's address, add the binding, Email Routing for `info@`).
- `docs/content.md`: Contact is a Home section; the domain line corrected
  (`sae-audio.it` is Sergio's, registered at Tophost since 2021).

## Left to the builder

- Settled in the plan: the secret is set once with `pnpm env:file
  wrangler-secret`; Turnstile is a script tag with implicit rendering, no
  package.
- Exact copy of toasts, privacy line and privacy page, in it and en.
- Whether the honeypot is a `name` the browser might autofill; pick one it will
  not.

## Depends on

`feat/showcase-site` landing on `dev` first: Home's Contact section, the
Contact page being removed, `contact-links.tsx` and the hash spy all live in
that branch's uncommitted work today.
