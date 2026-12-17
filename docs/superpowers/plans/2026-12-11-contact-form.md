# Contact Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Contact becomes a part of Home with a form that sends a Message to Sergio through the Worker, its outcome a toast in Italian or English.

**Status:** implemented (uncommitted) @ 2026-12-17T09:39:56Z

**Architecture:** The `contact/page.tsx` route goes; the menu leads to Home's `#contact`. A new `message` feature holds the Message schema, a Server Action that checks the bot check (Turnstile) and calls the Worker's `send_email` binding, and a TanStack Form that hands its `FormData` to the action through `useActionState` (allonfire ADR 0017). Until `sae-audio.it` is on Cloudflare the binding is absent and every send ends in the error toast.

**Tech Stack:** Next.js 16 Server Actions on OpenNext Cloudflare, `@tanstack/react-form`, zod 4, next-intl, sonner, Cloudflare Turnstile (script tag, no package), Vitest (unit, browser), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-11-contact-form-design.md`

**Depends on:** `feat/showcase-site` landed on `dev` (Home's Contact part, `contact/page.tsx`, `contact-links.tsx`, `HashSpy` live there today). Start from a branch cut from that `dev`.

## Global Constraints

- Every visible word through next-intl, in `it.json` and `en.json`; Italian is the source. No em dash in visible text.
- A message says what happened and stops: never "Riprova" / "Try again" (`conventions.md`, Comments).
- Domain words: **Contact**, **Message** (`CONTEXT.md`); never "Contact page" or "Contact section".
- Limits, all fields required: name ≤ 100, subject ≤ 150, message 10 to 5,000 characters, email a valid address; the same in browser and action.
- Mail to Sergio: plain text, subject `[sae-audio.it] <visitor's subject>`, labels in Italian, `replyTo` the visitor.
- Destination `sergio74.asso@hotmail.com`; sender on `sae-audio.it`.
- Env keys named by purpose, not vendor: `NEXT_PUBLIC_BOT_CHECK_SITE_KEY`, `BOT_CHECK_SECRET_KEY`, binding `EMAIL`.
- No secret in the browser bundle; the browser learns only sent, failed or field errors.
- Turnstile test keys: site `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`.
- No new runtime dependency but `@tanstack/react-form`; no TanStack Query.
- Paths in code and tests are composed from `ROUTE`/`ANCHOR`, never string literals.
- The Worker stays under 3 MiB gzipped (`pnpm build:worker`).
- No commit unless the user asks.

## Review Focus

- Send pressed twice, or Enter held: one Message (button disabled while pending). Test in Task 7.
- A subject with a line break (`"Hi\r\nBcc: x@y.z"`): the mail subject carries no CR or LF. Test in Task 4.
- Name, subject or message of spaces only: invalid, as if empty (trimmed before the limits). Test in Task 2.
- A post made before hydration: the outcome still shows, in the live region under Send. Test in Task 8 (JavaScript disabled context).
- `/en`: every label, field error, toast and the privacy line in English. Test in Tasks 7 and 8.

---

### Task 1: Contact moves to Home

**Files:**
- Delete: `src/app/[locale]/contact/page.tsx`
- Modify: `src/features/i18n/constants/route.ts` (drop `CONTACT`), `src/features/i18n/routing.ts` (its `pathnames` entry), `src/app/sitemap.ts`, `src/features/navigation/components/main-nav.tsx`, `src/features/navigation/components/mobile-nav.tsx`
- Test: `e2e/header.spec.ts`, `e2e/routing.spec.ts`

**Interfaces:**
- Produces: the menu's Contact entry links to `{ hash: ANCHOR.CONTACT, pathname: ROUTE.HOME.PATH }`, built as `model-list.tsx` builds its `listing`, never shown as current (as the model sections' "all" links).

- [x] **Step 1: Write the failing e2e tests.**
  - `header.spec.ts`, "the menu's Contact entry lands on Home's Contact": desktop, click `IT.Nav.contact` in the banner; phone, the same through the sheet. Expect the URL `` `${address(ROUTE.HOME.PATH, "it")}#${ANCHOR.CONTACT}` `` and the heading `IT.Contact.title` in view.
  - `routing.spec.ts`: the old addresses answer the localized 404 through `expectNotFound(page, path, IT.Common.NotFound.title)`; the paths are composed in the test from a file-local `{ IT: "/contatti", PATH: "/contact" }` pair, now absent from `ROUTE`.
  - `routing.spec.ts` "sends an internal address to its Italian one" and `header.spec.ts`'s script test use `ROUTE.LAB`.
- [x] **Step 2: Run** `pnpm test:e2e e2e/header.spec.ts e2e/routing.spec.ts`. Expected: FAIL (the link goes to `/contatti`, which renders).
- [x] **Step 3: Implement.** Delete the page, `ROUTE.CONTACT` and its `pathnames` and sitemap entries; the navs' `page()` helper keeps only `LAB`; Contact becomes an anchor link in both navs.
- [x] **Step 4: Run** the same e2e command and `pnpm static`. Expected: PASS.

### Task 2: Message schema and constants

**Files:**
- Create: `src/features/message/constants/message.ts`, `src/features/message/utils/message-schema.ts`, `src/features/message/utils/tests/message-schema.test.ts`
- Modify: `src/shared/constants/site.ts`, `docs/guides/conventions.md` (owners list gains `MESSAGE`; `SITE` line mentions the mail)

**Interfaces:**
- Produces:
  - In `site.ts`, a file-local `DOMAIN = "sae-audio.it"` above `SITE`, as `PHONE` is; `SITE.CONTACT.EMAIL` becomes `` `info@${DOMAIN}` ``; `SITE.CONTACT.MAIL = { FROM: `sito@${DOMAIN}`, SUBJECT_PREFIX: `[${DOMAIN}]`, TO: "sergio74.asso@hotmail.com" }`.
  - `MESSAGE = { BOT_CHECK: { SCRIPT_URL, VERIFY_URL }, FIELD: { BOT_CHECK: "cf-turnstile-response", EMAIL: "email", MESSAGE: "message", NAME: "name", SUBJECT: "subject", TRAP: "homepage" }, LIMIT: { MESSAGE: { MAX: 5000, MIN: 10 }, NAME: { MAX: 100 }, SUBJECT: { MAX: 150 } }, STATUS: { FAILED: "failed", IDLE: "idle", INVALID: "invalid", SENT: "sent" } } as const`. Both `BOT_CHECK` URLs are composed from a file-local base `https://challenges.cloudflare.com/turnstile/v0/` (`api.js`, `siteverify`).
  - `messageSchema` (exported: the form and the action parse with it); `type Message = z.infer<typeof messageSchema>` `{ email; message; name; subject }`; each failure's zod message is a key under `Contact.form.errors` (`required`, `email`, `tooLong`, `tooShort`).
  - `sendStatusSchema = z.enum(MESSAGE.STATUS)` and `type SendStatus`.

- [x] **Step 1: Write the failing tests:** a valid Message parses and is trimmed; spaces-only name, subject or message → `required`; `"a@b"` → `email`; a name of `MESSAGE.LIMIT.NAME.MAX + 1` → `tooLong`; a message of `MESSAGE.LIMIT.MESSAGE.MIN - 1` → `tooShort`; a message of `MESSAGE.LIMIT.MESSAGE.MAX` passes.
- [x] **Step 2: Run** `pnpm vitest run src/features/message`. Expected: FAIL (module missing).
- [x] **Step 3: Implement** the constants and `messageSchema` (`z.string().trim()` before each limit).
- [x] **Step 4: Run** the same command and `pnpm test` (the existing `SITE.CONTACT.EMAIL` readers). Expected: PASS.

### Task 3: Bot-check keys and the Worker secret

**Files:**
- Modify: `src/environment/environment.ts`, `.env.example`, `.dev.vars.example`, `env/.env.example`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `.github/actions/setup/action.yml`, `scripts/env/env-file.sh`, `scripts/env/tests/env-file.test.ts`, `docs/guides/deployment.md`

**Interfaces:**
- Produces: `env.NEXT_PUBLIC_BOT_CHECK_SITE_KEY: string` (client); the Worker reads `BOT_CHECK_SECRET_KEY` from `getCloudflareContext().env` (Task 4); `pnpm env:file wrangler-secret <file> <key> <env>`.

- [x] **Step 1: Write the failing test** in `env-file.test.ts`: "wrangler-secret pipes the value to wrangler secret put and never echoes it": with a `pnpm` stub, `run("wrangler-secret", file(), "B", "test")` exits 0, stdin `quoted`, args `exec wrangler secret put B --env test`; with env `prod` the args carry no `--env` (prod is the top-level Worker).
- [x] **Step 2: Run** `pnpm vitest run scripts/env`. Expected: FAIL (unknown command).
- [x] **Step 3: Implement.**
  - `env-file.sh`: the `wrangler-secret` command, its usage line and header comment.
  - `environment.ts`: `client: { NEXT_PUBLIC_BOT_CHECK_SITE_KEY: z.string().min(1) }`, in `experimental__runtimeEnv`.
  - `.env.example`: the site test key. `.dev.vars.example`: `BOT_CHECK_SECRET_KEY` = the test secret.
  - `env/.env.example`: blocks by owner, keys A to Z: `# Bot check: GitHub environment variables` (`NEXT_PUBLIC_BOT_CHECK_SITE_KEY`) and `# Bot check: Worker secrets (pnpm env:file wrangler-secret)` (`BOT_CHECK_SECRET_KEY`); the header says the values go to GitHub or to the Worker.
  - `ci.yml`: the site test key in `env`; the e2e job writes `.dev.vars` holding only the test secret before Playwright (no `NEXTJS_ENV`, so the production block stays).
  - `deploy.yml`: `NEXT_PUBLIC_BOT_CHECK_SITE_KEY: ${{ vars.NEXT_PUBLIC_BOT_CHECK_SITE_KEY }}`; `setup/action.yml` writes it into `.env.production.local` with the `SITE_*` pair (its comment and the `deployment.md` paragraph on baked values name it too).
  - `deployment.md`:
    - setup steps: the Turnstile widget with both `workers.dev` hostnames (if refused, test keys on both until the domain), the variable, and the one-time `pnpm env:file wrangler-secret env/.env.<test|production> BOT_CHECK_SECRET_KEY <env>` per environment (a Worker secret survives deploys; GitHub never holds it);
    - Secrets: `wrangler-secret` joins the command list; a rotated Worker secret is pushed again with `wrangler-secret`.
- [x] **Step 4: Run** `pnpm vitest run scripts/env` and `pnpm static`. Expected: PASS.

### Task 4: Delivering a Message

**Files:**
- Create: `src/features/message/utils/message-mail.ts`, `src/features/message/utils/deliver-message.ts`, `src/features/message/actions/send-message.ts`, tests `src/features/message/utils/tests/message-mail.test.ts`, `src/features/message/utils/tests/deliver-message.test.ts`
- Modify: `src/features/i18n/translations/it.json`, `en.json` (`Contact.mail.*`: the Italian labels; `en.json` holds the same Italian, the mail is always Italian)

**Interfaces:**
- Consumes: `messageSchema`, `MESSAGE`, `SITE.CONTACT.MAIL`, `Locale` (`@/features/i18n/routing`).
- Produces:
  - `type SendState = { status: "idle" | "sent" | "failed" } | { status: "invalid"; errors: Partial<Record<keyof Message, string>> }`, its status values typed from `SendStatus` (exported from `deliver-message.ts`).
  - `messageMail(message: Message, locale: Locale): { subject: string; text: string }`: labels through `createTranslator({ locale: "it", messages: IT, namespace: "Contact.mail" })`, as `metadataText` in `app-metadata.ts` does.
  - `deliverMessage(formData: FormData, context: { env: Record<string, unknown>; fetch: typeof fetch }): Promise<SendState>`; the language comes from the form's hidden `MESSAGE.FIELD.LOCALE`, checked with `hasLocale` (Italian otherwise).
  - `sendMessage(_previous: SendState, formData: FormData): Promise<SendState>` (`"use server"`): `deliverMessage` with `getCloudflareContext().env` and the global `fetch`.
  - *Adjusted while writing:* `getLocale()` throws inside a Server Action here (next-intl reads `next/root-params`, which only a route has), so the form sends the page's language as a hidden field; a bound argument was refused by Biome's `noJsxPropsBind`.

- [x] **Step 1: Write the failing tests.**
  - `messageMail`: subject is `SITE.CONTACT.MAIL.SUBJECT_PREFIX` + the visitor's; a subject `"Hi\r\nBcc: x@y.z"` comes out with no `\r` or `\n`; text holds `IT.Contact.mail.name`, `IT.Contact.mail.email`, `IT.Contact.mail.language` with the language name for `en` and for `it`, and the message verbatim.
  - `deliverMessage`, with a fake `env.EMAIL = { send: vi.fn() }` and a fake `fetch` answering `{ success: true }`:
    - invalid fields → `invalid` with keys, no fetch, no send;
    - trap field filled → `sent`, no send;
    - siteverify `{ success: false }` → `failed`, no send; siteverify called with `secret` and `response`;
    - siteverify answering a body that does not parse (`{}` or not JSON) → `failed`, `console.error` called;
    - `BOT_CHECK_SECRET_KEY` missing → `failed`;
    - `EMAIL` missing → `failed`, `console.error` called;
    - `send` throws `Object.assign(new Error("x"), { code: "E_SENDER_DOMAIN_NOT_AVAILABLE" })` → `failed`, `console.error` with the code;
    - success → `sent`; `send` called once with `to: SITE.CONTACT.MAIL.TO`, `from: SITE.CONTACT.MAIL.FROM`, `replyTo` the visitor, `subject` and `text` from `messageMail`.
- [x] **Step 2: Run** `pnpm vitest run src/features/message`. Expected: FAIL.
- [x] **Step 3: Implement.** `EMAIL` through a type guard; the secret through `z.string().min(1).safeParse`; the siteverify reply through a file-local `z.object({ success: z.boolean() })` with `safeParse`. Every failure branch reports (`console.error`) before returning `failed` (`conventions.md`, Fallbacks).
- [x] **Step 4: Run** the same command. Expected: PASS.

### Task 5: Toasts with a kind

**Files:**
- Modify: `src/features/feedback/components/toaster.tsx`, `src/shared/constants/toast.ts`, `src/shared/styles/theme.css`, `src/app/globals.css`, `DESIGN.md`
- Test: `src/features/feedback/components/tests/toaster.browser.test.tsx`

**Interfaces:**
- Produces: `toast.success` / `toast.error` render with allonfire's kind colours and icons (`packages/ui/src/features/feedback/components/aof-toaster.tsx`), without its info and loading kinds; `TOAST.STICKY: { duration: Number.POSITIVE_INFINITY }` (closable, unlike `PERSISTENT`); a `--success` token and its `--color-success` utility.

- [x] **Step 1: Write the failing test:** inside `NextIntlClientProvider` with `it.json`, `toast.error("x")` shows a toast whose border colour is the computed `--destructive`, `toast.success("y")` the computed `--success`.
- [x] **Step 2: Run** `pnpm vitest run --config vitest.browser.config.ts src/features/feedback`. Expected: FAIL.
- [x] **Step 3: Implement.**
  - `theme.css`: `--success` day and night, starting from allonfire's values, adjusted until it is WCAG AA against this palette's toast ground; the ratio written beside it, as every pair there.
  - `globals.css`: `--color-success: var(--success);` in `@theme inline`, beside `--color-destructive`.
  - `DESIGN.md`: `success-day` / `success-night` in the front matter; Colors says a green marks only a sent Message ("Near-black, near-white and one red" gains that exception).
  - `toaster.tsx`: the kinds as allonfire's `cva`.
- [x] **Step 4: Run** the same command. Expected: PASS.

### Task 6: Privacy page

**Files:**
- Create: `src/app/[locale]/privacy/page.tsx`
- Modify: `src/features/i18n/constants/route.ts` (`PRIVACY: { IT: "/privacy", PATH: "/privacy" }`), `src/features/i18n/routing.ts` (`pathnames`), `src/app/sitemap.ts`, `src/shared/components/site-footer.tsx`, translations (`Privacy.*`, `Footer.privacy`)
- Test: `e2e/privacy.spec.ts`, `e2e/footer.spec.ts`

- [x] **Step 1: Write the failing e2e tests.**
  - `privacy.spec.ts`: `ROUTE.PRIVACY` shows h1 `IT.Privacy.title` and the controller line, `IT.Privacy.controller` with its `{phone}` and `{email}` replaced by `SITE.CONTACT.PHONE_LABEL` and `SITE.CONTACT.EMAIL`; `address(ROUTE.PRIVACY.PATH, "en")` shows `EN.Privacy.title`.
  - `footer.spec.ts`: the footer links to the privacy page by `IT.Footer.privacy`.
- [x] **Step 2: Run** `pnpm test:e2e e2e/privacy.spec.ts e2e/footer.spec.ts`. Expected: FAIL.
- [x] **Step 3: Implement** with `Page` and `PageHeading` like the Lab page. Contact details reach the text only as `{phone}` / `{email}` placeholders. Content, short paragraphs: who handles the data (Sergio Assolari; no VAT number yet); what the form collects; used only to reply, not stored by the site; it passes through Cloudflare (hosting, the bot check, email); the visitor's rights (access, correction, deletion, complaint to the Garante).
- [x] **Step 4: Run** the same e2e command and `pnpm static`. Expected: PASS.

### Task 7: The Message form

**Files:**
- Create: `src/features/message/utils/form.ts` (`createFormHook`), `src/features/message/components/text-field.tsx`, `submit-button.tsx`, `bot-check.tsx`, `message-form.tsx`, test `src/features/message/components/tests/message-form.browser.test.tsx`
- Modify: `package.json` (`@tanstack/react-form`, the version allonfire pins), translations (`Contact.form.*`)

**Interfaces:**
- Consumes: `messageSchema`, `MESSAGE`, `SendState`, `TOAST.STICKY`, `ROUTE.PRIVACY`, `env.NEXT_PUBLIC_BOT_CHECK_SITE_KEY`.
- Produces: `MessageForm({ action, siteKey }: { action: (previous: SendState, formData: FormData) => Promise<SendState>; siteKey: string })`, a client component; Home passes `sendMessage` and `env.NEXT_PUBLIC_BOT_CHECK_SITE_KEY` (a prop, so the browser test needs no env).
- *Adjusted while writing:*
  - the toast is raised in an effect on the action's answer (`useEffectEvent`), as allonfire's `useToastThenList` does: a client wrapper around the action cannot post before hydration, which Task 8's no-JavaScript test and the Review Focus require; the Compliance review's "toast in the wrapper" fix is withdrawn for that reason;
  - Turnstile renders explicitly (`api.js?render=explicit`), re-mounted after each send (`key`), so it also appears after a navigation inside the site and every send gets a fresh token;
  - `form-context.ts` holds TanStack's contexts, as allonfire's does, so the field and the hook never import each other; `types/turnstile.d.ts` types `window.turnstile`;
  - `vitest.browser.config.ts` aliases `next/script` to its ES module, as it does `next/image`.

- [x] **Step 1: Write the failing browser tests** (`NextIntlClientProvider` + `Toaster`, a fake `action`, the Turnstile script not loaded):
  - empty submit → four field errors from `IT.Contact.form.errors`, `action` not called, focus on the name field;
  - action answering `sent` → toast `IT.Contact.form.sent`, fields empty;
  - action answering `failed` → toast `IT.Contact.form.failed` with links `SITE.CONTACT.WHATSAPP_URL` and `SITE.CONTACT.PHONE_URL`, fields keep their values, the same text in the live region under Send;
  - while the action is pending the button is disabled: two clicks, one call;
  - with `en.json` the labels and the `failed` toast read from `EN`;
  - the privacy line links to `ROUTE.PRIVACY.PATH`.
- [x] **Step 2: Run** `pnpm vitest run --config vitest.browser.config.ts src/features/message`. Expected: FAIL.
- [x] **Step 3: Implement.**
  - Fields and submit as allonfire's `AOFTextField` / `AOFSubmitButton` / `submitAOFForm` / `formDataTo`, trimmed to this form; validators `onSubmit` from `messageSchema`.
  - `useActionState` over the Server Action itself; an effect on its answer raises the toast (allonfire's `useToastThenList`); on `sent` it also resets the fields; after `sent` or `failed` the bot check mounts anew. `failed` uses `TOAST.STICKY`. The live region renders from the state, so a post before hydration still shows the outcome.
  - `<form action={formAction}>`, sent through `startTransition`.
  - Trap: an input `name={MESSAGE.FIELD.TRAP}`, `tabIndex={-1}`, `autoComplete="off"`, visually hidden and `aria-hidden`.
  - `BotCheck`: `next/script` `MESSAGE.BOT_CHECK.SCRIPT_URL`; on `onReady`, `turnstile.render(container, { sitekey, language })`, removed on unmount; the widget puts `MESSAGE.FIELD.BOT_CHECK` in the form's own `FormData`.
  - `invalid` from the action shows its errors under the fields.
- [x] **Step 4: Run** the same command. Expected: PASS.

### Task 8: Contact on Home, end to end

**Files:**
- Modify: `src/app/[locale]/page.tsx` (Contact part), `src/shared/components/contact-links.tsx` (its "No forms" comment), translations
- Test: `e2e/contact.spec.ts`

- [x] **Step 1: Write the failing e2e tests:**
  - desktop: phone, WhatsApp note and `SITE.CONTACT.EMAIL` sit left of the form (bounding boxes); phone width: the form is below them;
  - the intro reads `IT.Contact.intro`, now the «Con passione e impegno…» line;
  - filled and sent (Turnstile test key; wait for `input[name=MESSAGE.FIELD.BOT_CHECK]` to hold a value) → toast `IT.Contact.form.failed` (no `EMAIL` binding in preview);
  - `/en` → the toast reads `EN.Contact.form.failed`;
  - JavaScript disabled (`test.use({ javaScriptEnabled: false })`): sent → the page shows `IT.Contact.form.failed` in the live region.
- [x] **Step 2: Run** `pnpm test:e2e e2e/contact.spec.ts`. Expected: FAIL.
- [x] **Step 3: Implement** layout A, still the journey's one calm block, no new motion: `md:grid-cols-2`, left the existing phone, note and email (left-aligned from `md`), right `<MessageForm action={sendMessage} />`. No socials. `Contact.intro` carries the line «Con passione e impegno… amplificatori BOUTIQUE di altissima qualità» (`docs/content.md`, Home text, the full sentence, typos fixed; English written from it).
- [x] **Step 4: Run** `pnpm check` and `pnpm build:worker`. Expected: PASS, Worker under 3 MiB.

### Task 9: Decisions and docs

**Files:**
- Modify: `docs/adr/0004-static-only-on-workers-free.md`, `docs/adr/0005-contact-form-sends-through-cloudflare-email.md`, `docs/guides/deployment.md`, `docs/content.md`, `docs/design/journey.md`, `PRODUCT.md`

- [x] **Step 1: ADR 0004:** the Worker also runs the Message Server Action, and renders Home on request after a form post made without JavaScript; it reads one secret and, from the domain day, the `EMAIL` binding.
- [x] **Step 2: ADR 0005:** built; the form is always shown, no flag; the error toast covers the time before the domain; `useActionState`, not TanStack Query; Turnstile by script tag; env keys named by purpose.
- [x] **Step 3: `deployment.md`, Before going live:** replace "only the `SITE_URL` variable changes; no code does" with the domain-day checklist: onboard `sae-audio.it` to Email Service; verify `SITE.CONTACT.MAIL.TO`; add `"send_email": [{ "name": "EMAIL", "destination_address": "sergio74.asso@hotmail.com" }]` to both Workers in `wrangler.jsonc`; Email Routing for `info@`; real bot-check keys if test keys were used; `SITE_URL`; send one Message on `test`.
- [x] **Step 4: `content.md`:** Contact is a part of Home; the domain line: `sae-audio.it` is Sergio's, at Tophost since 2021, its old WordPress site disabled; the "Contact form" lines (top and open points) say it is built and waits only for the domain; the "Contact section, when it is rebuilt" line is done; open point: Sergio approves the privacy text.
- [x] **Step 5: `journey.md`** step 6: one calm block with Sergio's number, mail and the form, then the footer. **`PRODUCT.md`:** the form exists; domain words gain Contact and Message.
- [x] **Step 6: Run** `pnpm static`. Expected: PASS.

## Documentation checked

- `AGENTS.md` — applied: guides read before each area; `graphify update .` after code changes (all tasks)
  > Before touching an area, read its guide.
- `CLAUDE.md` — applied: it only includes `AGENTS.md`
  > @AGENTS.md
- `CONTEXT.md` — applied: **Contact** and **Message** added and used, the feature named `message`; no "Contact page" (Global Constraints, tasks 1, 2, 8)
  > _Avoid_: Contact page, Contact section
- `docs/guides/conventions.md` — applied: mail settings under `SITE.CONTACT.MAIL` from a file-local domain; one `MESSAGE` owner with nested `LIMIT`, `STATUS` read through `z.enum`; env keys by purpose; composed paths; failures report before falling back; no "Try again" copy (tasks 1 to 4, 7)
  > Constants are one nested object per owner
  > In doubt, nest, and expand the owner that already exists
  > A path is never a string literal, tests included: compose
  > Name a service, host, bucket or env key after its purpose, never its software (`media`, not `r2`), so the software can change underneath.
  > A fallback that swallows an error (`.catch(() => x)`, or a `catch {}` that
  > A message says what happened and stops.
- `docs/guides/code-style.md` — applied: type guard and `safeParse` for the binding, the secret and the siteverify reply; `_previous`; client component only for the form (tasks 4, 7)
  > **Narrow instead of casting**, in this order:
  > Default to Server Components.
- `docs/guides/testing.md` — applied: tests beside the feature in `tests/`, `@module-tag` first line, browser tests for the client form, copy read from the translations JSON and `SITE` (tasks 2, 4 to 8)
  > **Copy** is read from its source: the translations JSON (`src/features/i18n/translations/*.json`) and `SITE`, never retyped.
- `docs/guides/deployment.md` — applied: bot-check setup, the Worker secret, the secrets list and the domain-day checklist (tasks 3, 9)
  > `sae-audio.it` is Sergio's, at Tophost since 2021. Until its DNS is on
- `docs/guides/tooling.md` — applied: Next's bundled `forms.md` read for `useActionState`; `vercel-react-best-practices` for the toast in the submit flow; knip and jscpd stay clean (tasks 7, 8)
  > For Next.js, read the docs that ship with the installed version first:
  > Before implementing anything in Next.js or React, check these for a guide that
- `docs/adr/0002-language-routing-through-proxy.md` — applied: `/privacy` added to next-intl's `pathnames`; the Contact route removed from them (tasks 1, 6)
  > Page addresses are translated per language (`/amplificatori`,
- `docs/adr/0004-static-only-on-workers-free.md` — applied: amended for the Server Action and the no-JavaScript post; 3 MiB check (tasks 8, 9)
  > The Worker must stay under 3 MiB gzipped, which rules out heavy server-side
- `docs/adr/0005-contact-form-sends-through-cloudflare-email.md` — applied: binding, Turnstile, trap field, nothing stored, form fields (tasks 2, 4, 7, 9)
  > Cloudflare Turnstile and a hidden trap field keep bots out;
- `docs/content.md` — applied: Contact on Home carries the «Con passione e impegno…» line; domain line, form lines, privacy text open point (tasks 8, 9)
  > - **Contact:** a part of Home, no page of its own. It opens with the line «Con
  > - **Domain:** `www.sae-audio.it`, Sergio's, at Tophost since 2021; its old
- `docs/brief.md` — applied: the destination address (task 2)
  > La mail di contatto info@sae-audio.it   deve essere indirizzata a sergio74.asso@hotmail.com   oppure a   dumbleclone@live.it
- `docs/design/journey.md` — applied: Contact stays one calm block, CSS only; step 6 updated (tasks 8, 9)
  > 6. Intimacy: one calm block with Sergio's number, mail and the form, then the
- Not applicable: `docs/adr/0001-media-pipeline.md`, `docs/design/ai-prompts.md` — no photos or media change
- Not applicable: `docs/adr/0003-git-hooks-in-husky.md` — no hook changes
- Not applicable: `docs/agents/README.md`, `docs/agents/domain.md`, `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` — agent setup docs, no issue or label work in this change

## Compliance review

Reviewer: fresh subagent

- [x] env keys named after Turnstile; conventions.md, "Name a service, host, bucket or env key after its purpose, never its software"; renamed `NEXT_PUBLIC_BOT_CHECK_SITE_KEY` / `BOT_CHECK_SECRET_KEY`
- [x] toast raised from a `useEffect` on state; tooling.md, "Before implementing anything in Next.js or React, check these for a guide that covers it and follow it" (`rerender-move-effect-to-event`); toast raised in the action wrapper. Withdrawn while writing: a client wrapper cannot post before hydration (Task 8); the effect stays, as allonfire's `useToastThenList`
- [x] `sendMessage(previous, …)` unused parameter; code-style.md, "an intentionally unused parameter starts with `_`"; `_previous`
- [x] siteverify reply read without a schema; code-style.md, "`schema.parse()` for anything from outside (JSON, responses, env)"; file-local schema with `safeParse`, test added
- [x] `--success` without ratio, utility and DESIGN.md front matter; theme.css "Every text pair is WCAG AA; the ratio is written beside it."; Task 5 covers all three
- [x] second `CONTACT` owner and retyped domain; conventions.md, "In doubt, nest, and expand the owner that already exists"; mail under `SITE.CONTACT.MAIL` from a file-local `DOMAIN`, feature owner `MESSAGE`, nested limits, composed URLs
- [x] hand-written status union; conventions.md, "never a hand-written union"; `MESSAGE.STATUS` through `z.enum`
- [x] mail labels retyped in the test; testing.md, "**Copy** is read from its source"; `Contact.mail.*` translations through `createTranslator`
- [x] Sergio's name retyped in the privacy test; testing.md, same rule; the test reads `IT.Privacy.controller` with placeholders
- [x] ADR 0004 amendment too narrow; ADR 0004, "only to answer the localized 404"; amendment names the no-JavaScript post
- [x] deployment.md partly updated; deployment.md, "To rotate a value, change it in every file that names it, then push it again with `gh-secret`."; secrets list, rotation and the "no code does" line covered
- [x] `env/.env.example` block named by destination; env/.env.example, "Blocks by owner, keys in alphabetical order."; `# Bot check: …` blocks
- [x] e2e in the wrong spec files and literal paths; conventions.md, "A path is never a string literal, tests included: compose it"; tests moved to header, routing and footer specs, `expectNotFound`, composed URLs
- [x] "The Contact page goes" in the Architecture; CONTEXT.md, "_Avoid_: Contact page, Contact section"; reworded
- [x] journey.md left stale; journey.md, "one calm block with Sergio's number and mail"; Task 9 Step 5 updates it, and `PRODUCT.md` too

## Compliance review (write)

Reviewer: fresh subagent, on `git diff` and the untracked files (the other session's staged work left out)

- [x] `text-field.tsx` error key typed as `ValueOf` with a hand-made guard; conventions.md, "never a hand-written union, never `ValueOf`"; `z.enum(MESSAGE.ERROR).safeParse`
- [x] `deliver-message.ts` siteverify fetch outside any `try`: an unreachable bot check threw instead of answering `failed`; ADR 0005, "a failed send says so and offers WhatsApp and the phone"; `try`/`catch`, reported, test added
- [x] `deliver-message.ts` `.catch((error) => error)` lost the JSON error; conventions.md, "A fallback that swallows an error (`.catch(() => x)`, or a `catch {}` that"; the same `catch` reports it
- [x] `main-nav.tsx`, `mobile-nav.tsx` the Contact href defined twice at module scope; conventions.md, "A loose `const X_Y = ...` at the top of a file is a smell."; built inside each component, as `ModelList` builds its listing
- [x] privacy link, WhatsApp and Call links, footer privacy link under 44px; DESIGN.md, "Touch targets are at least 44px."; `min-h-11`
- [x] privacy link a plain `<a>`; existing pattern (next-intl `Link`, as `site-footer.tsx`); `Link`
- [x] `rel`/`target` retyped beside `contact-links.tsx`'s `EXTERNAL`; conventions.md, "A constant has one home, the owner's object, and one definition."; `LINK.EXTERNAL` (`src/shared/constants/link.ts`), owners list updated
- [x] `TextField` redeclared `autoComplete`, `maxLength`, `type`; code-style.md, "A component that wraps another takes the wrapped component's props"; props from the input and textarea, minus what it sets, spread
- [x] tests: `"en" | "it"` retyped, `Object.keys(...) as` casts, the valid Message defined three times; conventions.md, "never a hand-written union", code-style.md, "Narrow instead of casting", conventions.md, "one definition"; `Locale`, `FIELD_ORDER`, `message-fixture.ts`

## Changed after review in the browser (2026-12-17)

Asked by Iso after the plan was stamped; each overrides the task it names.

- Layout (Task 8): one grid; Name, Email, Subject left, Message right as tall as the three; under them the bot check left, privacy line and Send right, 5px under the field errors. WhatsApp number and mail on one line under the intro. Send centered on a phone, as the Lab's link, with `IconSendFilled`.
- Bot check (Task 7): loads on the first focus inside the form; its 65px is always held, so nothing shifts.
- Toasts (Task 5): allonfire's AOFToaster look, filled with `--toast-error` / `--toast-success` (white at 7:1 and over, both themes), pictogram band, small close button; `--success` and its border/icon styling removed.
- Failed send (Task 7): a plain error toast with the timeout, no WhatsApp/Call links, `TOAST.STICKY` removed. The line under Send speaks only before hydration (no JavaScript), as plain text; `Contact.form.call` and `Contact.form.whatsapp` removed.
- Privacy (Task 6): no footer link, `Footer.privacy` removed; the form's link reads "Privacy", inline in its sentence (under 44px: WCAG 2.5.8's inline exception); the page title in the section-title style.
- HashSpy: scrolls only links to its `ANCHOR` sections itself (a second press on the menu's Contact moved nothing); other `#` links, the skip link's, keep the browser's jump and focus.

## Implementation Log
- Implemented: 2026-12-17T09:40:12Z
- Workspace: fresh-branch — feat/contact-form (cut from dev by hand: the script resolved to the merged feat/showcase-site, so the run went back to dev and cut feat/contact-form, the other session's staged files restored to the index as found)
- Committed: no — awaiting user review
