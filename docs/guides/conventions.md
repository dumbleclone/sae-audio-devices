# Code conventions

Rules for constants, schemas, fallbacks, comments and names. They apply to
every file under `src/` and `scripts/`. Adapted from allonfire's
`conventions.md`; that repo's helper packages do not exist here.

## Constants

- **The type comes from zod.** An `as const` object is the source, `z.enum(OBJECT)` (number values work too) or `z.literal(TUPLE)` builds the schema, and the type is the schema's `z.infer`: never a hand-written union, never `ValueOf`.

- **Constants are one nested object per owner**, named so the first word says
  where a value comes from. Never write a flat `X_Y_Z` beside its siblings, and
  never a name that carries its value (`VERSION.CURRENT`, not `V1`).

  The owners in this repo:
  - `SITE`: name, domain, contact links, social links
    (`src/shared/constants/site.ts`);
  - `MEDIA`: widths, extensions, content types, cache header, where the files live
    (`src/features/media/constants/media.ts`);
  - `HTTP`: header names and values, statuses (`src/shared/constants/http.ts`);
  - `LINK`: how the site's links behave (`src/shared/constants/link.ts`);
  - `ROUTE`: every page's address, internal and Italian
    (`src/features/i18n/constants/route.ts`);
  - `ANCHOR`: the Home sections with a `#` address
    (`src/shared/constants/anchor.ts`);
  - `NAV_ICON`: each menu entry's icon
    (`src/features/navigation/constants/nav-icon.ts`);
  - `CATALOG`: the lab's services and every Model's facts
    (`src/features/catalog/constants/catalog.ts`);
  - `HERO`: the exploding amplifier's photo and layers
    (`src/features/hero/constants/hero.ts`);
  - `METADATA`: indexing, Open Graph locales, metadata paths, theme colours
    (`src/features/metadata/constants/metadata.ts`);
  - `LIGHTBOX`: what the full-screen preview is told
    (`src/shared/constants/lightbox.ts`);
  - `UNIT`: time and size units (`src/shared/constants/units.ts`);
  - `ENV`: the values `NODE_ENV` takes (`src/shared/constants/env.ts`);
  - `NEXT`: where Next writes its build (`src/shared/constants/next.ts`);
  - `SEPARATOR`: how the site joins pieces of text
    (`src/shared/constants/separators.ts`);
  - `SAE_LOGO`: the logo's paths and boxes
    (`src/features/brand/constants/sae-logo.ts`);
  - `IMAGE`: the colours generated images are drawn in
    (`src/features/image/constants/image.ts`);
  - `PWA`: the service worker's and the Offline page's paths and timings
    (`src/features/pwa/constants/pwa.ts`);
  - `TOAST`: the options a toast is sent with (`src/shared/constants/toast.ts`);
  - `MESSAGE`: a Message's fields, limits, errors, statuses and the bot check's
    addresses (`src/features/message/constants/message.ts`);
  - `MAIL`: how a Message is mailed, server only
    (`src/features/message/constants/mail.ts`); the mailbox it goes to is
    each Worker's `MAIL_TO` var, so Sergio's stays out of the browser's code;
  - `MACOS`: what macOS leaves on a non-Apple volume
    (`src/shared/constants/macos.ts`);
  - `WORKER`: the Worker's free-plan limits (`scripts/ci/constants/worker.ts`);
  - `E2E`: what the e2e specs share (`e2e/constants/e2e.ts`);
  - `VITEST`: test runner limits (`src/shared/constants/vitest.ts`).

  An object literal cannot read its own keys: shared pieces are file-local
  consts above it. A path is never a string literal, tests included: compose
  it.

- **A constant has one home, the owner's object, and one definition.** A loose
  `const X_Y = ...` at the top of a file is a smell. Before adding one, search
  for its value. The same number for two different meanings stays two
  constants.

  What may stay file-local:
  - a lookup keyed by one component's own props that holds components or icons;
  - a value derived from a `cva`;
  - a number used once inside one pure helper.

  A class list is never a constant (`code-style.md`, CSS).

- **A duration or a size is written through `UNIT`**
  (`src/shared/constants/units.ts`): `10 * UNIT.MS_PER_SECOND`,
  `5 * UNIT.MS_PER_MINUTE`, never `10_000` or `300_000`. Tests and tool
  configs follow this too. A wait under a second stays a number
  (`{ timeout: 50 }`).

- **The shape of an owner's object:**
  - **A lookup is a keyed record**, `as const satisfies Record<K, V>`, never a tuple array of pairs.
  - **Sibling keys with a shared prefix nest.** `ADD_X` and `EDIT_X` are `X.ADD` and `X.EDIT`.
  - **A unit is a key inside a group, never at the owner's top**: ceilings and counts in `LIMIT`, fall-backs in `DEFAULT`, waits in `DELAY` or `TIMEOUT`, pixel sizes in `SIZE`. Keys are sorted A to Z.
  - **In doubt, nest, and expand the owner that already exists** instead of adding a sibling.
  - **Only constants live in `constants/`.** JSX, `cva`, helpers and schemas sit next to their user (`components/`, `utils/`). A schema stays beside its owner's file as `*-schema.ts` only where a `z.infer` of the constant's type needs it.
  - **An error value follows its data format, a key follows the constant rule.**

## Schemas

Export a zod schema only when something outside its file parses with it. A
schema written only to derive a type stays file-local, and only the `z.infer`
type is exported.

## Fallbacks

A fallback that swallows an error (`.catch(() => x)`, or a `catch {}` that
returns a default) still reports the error. Only what the user sees falls
back.

## Comments

A comment says what a thing is or does, never which files use it today. A list
of consumers goes stale; the code already says who imports what.

Use "can" or "is allowed" for permissions; reserve "may" for possibility. Name
localized text "translations", except where a library API requires
"messages".

A message says what happened and stops. It never ends with "Try again", "Try
again later" or "in a moment" (Italian "Riprova …"). A step the person can take
stays ("Check the connection.").

## Names

- Name a service, host, bucket or env key after its purpose, never its software (`media`, not `r2`), so the software can change underneath.
- Domain words come from `CONTEXT.md`: a **Model**, its **Model kind**, a media **Group**.
