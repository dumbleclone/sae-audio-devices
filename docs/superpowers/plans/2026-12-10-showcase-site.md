# SAE Showcase Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. **No step commits.** The user commits through `/iso-commit` after reviewing the changes. Every subagent prompt that explores code carries `AGENTS.md`'s graphify rule: use the graph before the first grep, search or source-file read.

**Goal:** Turn the empty home page into SAE's bilingual showcase, with a scroll-driven Ultraphonix that opens into its real parts, Model pages, Lab services and contacts.

**Status:** implemented (uncommitted) @ 2026-12-11T11:06:58Z

**Architecture:**
- Static pages only. Content lives in a `CATALOG` constant (language-neutral facts) and the translation files (words).
- Photos are cut out on the Mac (rembg), then go through the existing media pipeline (AVIF committed in `public/media/`, served by the site); pages name photos by stem and the manifest supplies the hash.
- All motion is CSS: scroll timelines for the explode and reveals, React `<ViewTransition>` for the card morph. Without support, or with reduced motion, every page is a complete still page.

**Tech Stack:** Next.js 16 (App Router), React 19.3 `<ViewTransition>`, next-intl 4 `pathnames`, Tailwind v4, shadcn `base-nova` (Base UI), CSS scroll-driven animations, rembg 2.0.91 through `uvx`, sharp, Vitest, Playwright, `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-10-showcase-site-design.md`. Also read `CONTEXT.md`, `docs/adr/0001`, `0002`, `0004` and `docs/content.md`.

## Before Task 1 (user)

- [x] The scaffolding plan (`docs/superpowers/plans/2026-12-10-app-scaffolding.md`) is finished, committed and landed on `dev` (PR #1, v0.1.0).
- [x] Docker is running: `pnpm static` now lints the workflows in it (`static:workflows`). The implementer never touches the Cloudflare account, and media needs no account step (`docs/adr/0001`).
- [x] `uv` is installed (`which uvx`).
- [x] `assets-sergio` folders and photos are renamed to `<group>/<group>-NN` (owner, 2026-12-10): the Model is Rocker, the cabinets are `cabinet-1x12` and `cabinet-2x12`, the loose photos sit in `misc/`. `assets-sergio/rename-map.json` holds the old names.

## Global Constraints

- Motion is CSS only; no animation library or animated component registry. Everything non-essential sits behind `prefers-reduced-motion: no-preference`. Animate `transform` and `opacity` only.
- Scroll timelines exist from Chrome 115, Safari 26 and Firefox 159. Every scroll animation sits inside `@supports (animation-timeline: view())`, and the base styles are the complete still page.
- `animation-timeline` and `animation-range` are declared **after** the `animation` shorthand, which resets them.
- Copy: Italian is the source (`docs/content.md`), typos fixed (`sonorità`, `è`, `ispirati`, `laser`); English is written from it. No em dash in visible text, no "scroll" cue or arrow, no section counters, at most one eyebrow per three sections.
- A picture of an amplifier never shows an invented, removed or altered part. AI draws only the parts a front photo cannot show (cabinet, valves and transformers, wiring), each checked against Sergio's real photo of that part, and removes a background where the cut-out fails. A part that fails the check is replaced by the real photo of it.
- The explode is one picture split into its parts, as the reference video shows (<https://www.youtube.com/watch?v=7DuqiSJj5kA>, 00:00 and 02:10): closed, the parts rebuild the real front photo; apart, each carries a leader line, a name and one fact.
- AI images come from the best image model that runs free in Google AI Studio (the user's choice). Never enable billing.
- Photos carrying "Clover-Amp" branding or watermark are never listed.
- WCAG 2.2 AA: real headings and text in reading order, visible focus, 44px touch targets, keyboard-complete menus.
- Worker ≤ 3 MiB gzipped; every page statically generated, only unknown paths render on demand (ADR 0004).
- Palette and fonts stay as `src/shared/styles/theme.css` has them. The home hero is dark in both themes (`.dark` on its section).
- Internal routes are English: `/lab`, `/amplifiers`, `/amplifiers/[model]`, `/cabinets`, `/cabinets/[model]`, `/contact`. Italian addresses: `/laboratorio`, `/amplificatori`, `/amplificatori/[model]`, `/cabinet`, `/cabinet/[model]`, `/contatti`.
- Media is the site's own static files: `pnpm media:images` rewrites `public/media/` and the manifest, and both are committed together. No bucket, no upload, no media URL variable. Layouts and e2e assertions still measure the picture's box (an `aspect-ratio` from the manifest), never a loaded image.
- Everything `media:images` reads is published and stays in git history. A photo that must not be public (any "Clover-Amp" one) sits one level deeper, in `assets-sergio/<group>/unpublished/`, which the pipeline does not read.
- A path is never a string literal, tests included: internal paths and Italian addresses live in `ROUTE` (Task 2), e2e composes with `address(...)`.
- `pnpm static` passes at the end of every task: an export only a test reads yet is tagged `/** @internal */` or accepted in `knip.jsonc` with its reason, and the task that first uses it removes that.
- Model slugs: `overdrive-special`, `steel-string-singer`, `blue-deluxe`, `ultraphonix`, `rocker`, `dumblelator`, `cabinet-1x12`, `cabinet-2x12`.

## Review Focus

1. **A short or sideways screen** (phone landscape, 428px tall): the pinned amp must never cover the text. A screen under 31rem tall gets the still diagram. Pinned in Task 7.
2. **Pictures that do not load** (slow or lost connection, media files left out of a commit): every heading, label and spec stays readable, and each picture has alt text. Pinned in Task 7.
3. **Switching language on a Model page** lands on the same Model in the other language, never on Home or a 404. Pinned in Task 6.
4. **A Model under the wrong section** (`/amplificatori/cabinet-1x12`) or an unknown slug gets the localized 404. Pinned in Task 9.
5. **320px width or 200% zoom**: no horizontal scroll on any page. Pinned in Task 10.

## File Structure

| Path | Holds |
|---|---|
| `PRODUCT.md`, `DESIGN.md`, `docs/design/journey.md` | brand, design rules, feeling curve (Task 1) |
| `docs/design/ai-prompts.md` | the AI Studio prompts and their acceptance rules (Task 5) |
| `src/features/i18n/routing.ts` | locales and translated `pathnames` (Task 2) |
| `src/features/catalog/` | `CATALOG`, Model lookups, Model card, spec table, gallery (Tasks 3, 8, 9) |
| `src/features/media/utils/media-entry.ts` | `mediaImageKey` (Task 4) |
| `scripts/media/cutout.ts`, `scripts/media/utils/cutout.ts` | background removal and layer crops (Task 4) |
| `src/features/navigation/` | header, drop-downs, drawer, language and theme switches (Task 6) |
| `src/features/hero/` | `HERO` layers, hero components, `explode.css` (Task 7) |
| `src/shared/styles/motion.css` | reveal, card tilt, view-transition rules (Tasks 8, 9) |
| `e2e/*.spec.ts` | routes, header, hero, pages, accessibility |

---

## Phase 1: Foundations

### Task 1: Design rules before any page

**Files:**
- Create: `.claude/skills/impeccable/` (installed), `PRODUCT.md`, `DESIGN.md`, `docs/design/journey.md`
- Modify: `docs/guides/tooling.md`, `biome.jsonc` / `.jscpd.json` / `knip.jsonc` only if a check starts reading the skill folder

**Interfaces:**
- Produces: `PRODUCT.md` and `DESIGN.md`, read by every later UI task; `docs/design/journey.md` with the feeling curve and copy rules.

- [x] **Step 1: Install impeccable into the project**

Run: `npx skills add pbakaus/impeccable --skill impeccable`, choosing the project's `.claude/skills/`.
Expected: `.claude/skills/impeccable/SKILL.md` exists and `.agents/skills/impeccable` resolves to it.

- [x] **Step 2: Run impeccable `init`**

Answer from the spec, not from invention: visitors are guitarists; the site shows the work and gets contact; register is brand; mood is a dark, warm workshop; palette and fonts are `theme.css`'s. It writes `PRODUCT.md`.

- [x] **Step 3: Run impeccable `document`** in scan mode so `DESIGN.md` describes the existing tokens. `theme.css` wins where they disagree.

- [x] **Step 4: Write `docs/design/journey.md`**

Sections, copied from the spec: the "tell someone" sentence; the feeling curve (6 lines); the peak (every part apart and named, longest scroll); the signature move (the amp opens as the visitor reads how it is built); the copy and motion rules from Global Constraints.

- [x] **Step 5: Add one line under `docs/guides/tooling.md`** saying impeccable owns design work and reads `PRODUCT.md`/`DESIGN.md`.

- [x] **Step 6: Verify**

Run: `pnpm static`
Expected: exit 0.

### Task 2: Translated addresses, proved on the Worker, with Lab and Contacts

This is the riskiest piece (the proxy rewrite on OpenNext, ADR 0002), so it comes first and ships two real pages.

**Files:**
- Modify: `src/features/i18n/routing.ts`, `src/features/i18n/navigation.ts`, `src/app/[locale]/page.tsx` (`pageMetadata(ROUTE.HOME.PATH)`), `src/features/metadata/utils/tests/app-metadata.test.ts` (its `"/cabinet"` and `""` become `ROUTE` paths), `src/features/metadata/utils/indexed.ts`, `src/features/metadata/utils/app-metadata.ts`, `src/app/sitemap.ts`, `src/shared/components/site-footer.tsx`, `src/features/i18n/translations/{it,en}.json`, `e2e/routing.spec.ts`
- Modify too: `e2e/utils/locale-path.ts`
- Create: `src/features/i18n/constants/route.ts`, `src/app/[locale]/lab/page.tsx`, `src/app/[locale]/contact/page.tsx`, `src/shared/components/contact-links.tsx`, `src/features/catalog/constants/catalog.ts` (services only; Task 3 grows it)

**Interfaces:**
- Produces:
  - `ROUTE`, one entry per route, `{ PATH, IT }` (the internal path and the Italian address): `AMPLIFIER` (index), `AMPLIFIER_MODEL`, `CABINET`, `CABINET_MODEL`, `CONTACT`, `HOME`, `LAB`, `OFFLINE`; nest the pairs as `AMPLIFIERS.{INDEX,MODEL}` and `CABINETS.{INDEX,MODEL}` (`conventions.md`: shared prefixes nest);
  - `routing.pathnames` built from `ROUTE` with computed keys, `en` being `PATH`;
  - `type AppHref = Parameters<typeof getPathname>[0]["href"]` exported from `src/features/i18n/navigation.ts`;
  - `pageMetadata(path: AppHref, title?)`, `pageOpenGraph(path: AppHref, locale)` (the `path || ROOT` fallback goes), `alternatesFor(path: AppHref, locale, siteUrl)`, `sitemapEntries(paths: readonly AppHref[], siteUrl)`;
  - `ContactLinks()`: the four links (mail, WhatsApp, Instagram, Facebook), used by the footer and the contact page;
  - `CATALOG.SERVICES = ["build","repair","powerScaler","cabinets","pedals","pickups","bias","recone"] as const`;
  - `address(pathname: keyof typeof routing.pathnames, locale: Locale, params?: Record<string, string>): string` added to the existing `e2e/utils/locale-path.ts`: the translated path from `routing.pathnames`, served through its `localePath`.

- [x] **Step 1: Write the failing e2e cases in `e2e/routing.spec.ts`**

```ts
test("serves translated addresses", async ({ page }) => {
  const italian = await page.goto(address(ROUTE.LAB.PATH, "it"));
  expect(italian?.status()).toBe(HTTP.STATUS.OK);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(IT.Lab.title);
  const english = await page.goto(address(ROUTE.LAB.PATH, "en"));
  expect(english?.status()).toBe(HTTP.STATUS.OK);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(EN.Lab.title);
});
test("sends an internal address to its Italian one", async ({ page }) => {
  // The internal path, as a visitor who types it would.
  await page.goto(ROUTE.CONTACT.PATH);
  await expect(page).toHaveURL(address(ROUTE.CONTACT.PATH, "it"));
});
```

- [x] **Step 2: Run it to see it fail**

Run: `pnpm test:e2e e2e/routing.spec.ts --project=chromium`
Expected: FAIL (404).

- [x] **Step 3: Add `pathnames` to `routing.ts` and type the metadata helpers with `AppHref`**

Read the installed next-intl docs for `pathnames` first. `src/proxy.ts` does not change.

- [x] **Step 4: Build the Lab and Contacts pages**

Both are Server Components inside `Page`, with `generateMetadata` calling `pageMetadata`. Lab lists `CATALOG.SERVICES` from `Lab.services.<key>`, copy from `docs/content.md` "Lab services". Contacts shows phone (`tel:+` + `SITE.CONTACT.WHATSAPP_NUMBER`), the phone also being WhatsApp, and `ContactLinks`. No form. Sitemap lists `ROUTE.HOME`, `ROUTE.LAB`, `ROUTE.CONTACT`.

- [x] **Step 5: Prove it on the Worker**

Run: `pnpm build:worker && pnpm test:e2e e2e/routing.spec.ts`
Expected: PASS on all four projects, and the size check passes.
If the rewrite fails only on the Worker: stop, show the user the failure and ADR 0002's fallback (now with one `next.config.ts` rewrite per translated address). Do not switch silently.

- [x] **Step 6: Run `pnpm static && pnpm test`** (includes `static:i18n`). Expected: exit 0.

---

## Phase 2: Content and photos

### Task 3: The catalog

**Files:**
- Modify: `src/features/catalog/constants/catalog.ts`, translations, `docs/guides/conventions.md` (owners list: `CATALOG`)
- Create: `src/features/catalog/utils/catalog-schema.ts`, `src/features/catalog/utils/models.ts`, `src/features/catalog/utils/tests/models.test.ts`

**Interfaces:**
- Produces:
  - `CATALOG.KIND = { ACCESSORY: "accessory", AMPLIFIER: "amplifier", CABINET: "cabinet" } as const`;
  - `CATALOG.SLUG`, the display order: `["overdrive-special", "steel-string-singer", "blue-deluxe", "ultraphonix", "rocker", "dumblelator", "cabinet-1x12", "cabinet-2x12"] as const` (Biome sorts object keys, so order lives in this tuple; `ModelSlug` is `z.literal(CATALOG.SLUG)`);
  - `CATALOG.SPEC = { CHASSIS: "chassis", MAINS: "mains", MAINS_OPTION: "mainsOption", OUTPUT: "output", POWER: "power", SPEAKERS: "speakers", VERSIONS: "versions", WOOD: "wood" } as const`;
  - `CATALOG.MODEL[slug] = { kind, name, specs: Partial<Record<SpecKey, string>>, front: PhotoRef, gallery: readonly PhotoRef[] }`, with `type PhotoRef = { group: string; stem: string }`;
  - `type ModelSlug`, `type ModelKind`, `type SpecKey`, each a `z.infer` (`conventions.md`: never a hand-written union); a schema is exported only if another file parses with it;
  - `modelsOfKind(...kinds: ModelKind[]): { slug: ModelSlug; name: string; kind: ModelKind }[]` in catalog order;
  - `modelBySlug(slug: string, kinds: readonly ModelKind[])`: the Model with its slug, or `undefined`.
  - Translations `Models.<slug>.summary` and `Models.<slug>.features.<key>`, spec labels `Specs.<SpecKey>`, `Kind.<kind>`.

- [x] **Step 1: Write the failing test (`// @module-tag unit`)**

```ts
it("lists amplifiers and accessories together, cabinets apart", () => {
  expect(modelsOfKind("amplifier", "accessory").map((m) => m.slug)).toEqual([
    "overdrive-special", "steel-string-singer", "blue-deluxe",
    "ultraphonix", "rocker", "dumblelator",
  ]);
  expect(modelsOfKind("cabinet").map((m) => m.slug)).toEqual(["cabinet-1x12", "cabinet-2x12"]);
});
it("refuses a Model under the wrong kind", () => {
  expect(modelBySlug("cabinet-1x12", ["amplifier", "accessory"])).toBeUndefined();
  expect(modelBySlug("nope", ["cabinet"])).toBeUndefined();
});
it("has words for every Model in both languages", () => {
  for (const { slug } of modelsOfKind("amplifier", "accessory", "cabinet")) {
    expect(IT.Models).toHaveProperty([slug, "summary"]);
    expect(EN.Models).toHaveProperty([slug, "summary"]);
  }
});
```

- [x] **Step 2: Run** `pnpm vitest run src/features/catalog`. Expected: FAIL.

- [x] **Step 3: Fill `CATALOG.MODEL`** from `docs/content.md`'s Amplifiers and Cabinets tables. Only numbers, units and valve names go in `specs`, no words ("optional" and "or" are the label's job: `Specs.mainsOption` says it in each language); prose (reverb, filters, Fender 5E3 modification, closed or semi open back) goes in the translations. A fact the document does not give gets no row (Ultraphonix has no `mains`). `overdrive-special` takes photos from groups `overdrive-special` and `bluesmaster`.

Front photos (original file names, as stems):

| Model | Original | stem |
|---|---|---|
| ultraphonix | `ultraphonix/ultraphonix-02.jpg` | `ultraphonix-02` |
| overdrive-special | `overdrive-special/overdrive-special-41.jpg` | `overdrive-special-41` |
| steel-string-singer | `steel-string-singer/steel-string-singer-06.jpg` | `steel-string-singer-06` |
| blue-deluxe | `blue-deluxe/blue-deluxe-01.jpg` | `blue-deluxe-01` |
| rocker | `rocker/rocker-01.jpg` | `rocker-01` |
| dumblelator | `dumblelator/dumblelator-04.jpg` | `dumblelator-04` |
| cabinet-1x12 | `cabinet-1x12/cabinet-1x12-06.jpg` | `cabinet-1x12-06` |
| cabinet-2x12 | `cabinet-2x12/cabinet-2x12-02.jpg` | `cabinet-2x12-02` |

`gallery` stays empty until Task 4.

- [x] **Step 4: Run** `pnpm vitest run src/features/catalog && pnpm static`. Expected: PASS.

### Task 4: Cut-outs, layer crops and curated galleries

**Files:**
- Create: `scripts/media/cutout.ts`, `scripts/media/utils/cutout.ts`, `scripts/media/tests/cutout.test.ts`, `src/features/hero/constants/hero.ts`, `src/features/media/utils/tests/media-entry.test.ts`
- Modify: `src/features/media/constants/media.ts`, `src/features/media/utils/media-entry.ts` (beside `mediaImageEntry`), `package.json` (`media:cutout`), `catalog.ts`, `media-manifest.json` and `public/media/` (both generated)

**Interfaces:**
- Consumes: `CATALOG.MODEL[slug].front`, `slugify`, `inSequence`, `processImage`.
- Produces:
  - `MEDIA.CUTOUT = { MODEL: "birefnet-general-lite", PACKAGE: "rembg[cli,cpu]==2.0.91", PYTHON: "3.12", SUFFIX: "-cutout" }`;
  - `rembgArgs(input: string, output: string): string[]`;
  - `type Box = { left: number; top: number; width: number; height: number }` (fractions of the picture it cuts);
  - `maskToCanvas(input: Buffer, box: Box): Promise<Buffer>`: a PNG the input's size, transparent outside the box;
  - `findMediaImageKey(group: string, stem: string): string | undefined` and `mediaImageKey(group, stem): string`: the one manifest key `<stem>-<hash8>`; the second throws when none or several match;
  - `HERO.GROUP = "ultraphonix"`, `HERO.MASTER = { BOX: { left: 0.02, top: 0.235, width: 0.975, height: 0.56 }, SOURCE: "ultraphonix-02.jpg" }`, `HERO.OPERATION = { AI: "ai", CUTOUT: "cutout", MASK: "mask" } as const`, and `HERO.LAYER.<NAME> = { ANCHOR, BOX?, NUDGE?, OPERATION, STEM }`. `ANCHOR` is where the leader line starts (fractions of the canvas), `NUDGE` is `{ x, y, scale }` for an AI layer that came back slightly off.

Every layer is the whole master canvas, so the parts stack at the same place with no positioning:

| Layer | Operation | Box on the master canvas | Output stem |
|---|---|---|---|
| CABINET | AI (Task 5) | none | `hero-cabinet` |
| GRILLE | mask of the master, real pixels | 0.045, 0.391, 0.907, 0.529 | `hero-grille` |
| HEAD | the master with its background cut out | none | `hero-head` |
| PANEL | mask of the master, real pixels | 0.037, 0.205, 0.923, 0.205 | `hero-panel` |
| VALVES | AI (Task 5) | none | `hero-valves` |
| WIRING | AI (Task 5) | none | `hero-wiring` |

- [x] **Step 1: Write failing tests (`// @module-tag unit`)**

```ts
it("runs the pinned rembg through uvx", () => {
  expect(rembgArgs("in.jpg", "out.png")).toEqual([
    "--python", "3.12", "--from", "rembg[cli,cpu]==2.0.91",
    "rembg", "i", "-m", "birefnet-general-lite", "in.jpg", "out.png",
  ]);
});
it("keeps the canvas size and clears everything outside the box", async () => {
  const input = await sharp({ create: { width: 100, height: 50, channels: 4, background: "#ff0000" } }).png().toBuffer();
  const out = await maskToCanvas(input, { left: 0.5, top: 0, width: 0.5, height: 1 });
  const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([100, 50]);
  expect(data[3]).toBe(0);
  expect(data[(99 * info.channels) + 3]).toBe(255);
});
```
and for `mediaImageKey`, with the manifest stubbed: returns `x-abcdef12` for stem `x`; stem `x` does not match key `x-cutout-abcdef12`; a missing stem throws.

- [x] **Step 2: Run** `pnpm test:unit`. Expected: FAIL.

- [x] **Step 3: Implement**

`pnpm media:cutout` reads the originals, **bakes EXIF orientation with sharp before rembg** (rembg ignores it), and writes PNGs beside the originals in `assets-sergio/` (gitignored): the hero's head, grille and panel as `ultraphonix/hero-<layer>.png` (cut or masked from the master, which it crops with `HERO.MASTER.BOX`), every other listed photo as `<FOLDER>/<stem>-cutout.png`. The list is each Model's front photo plus any gallery entry whose stem ends in `-cutout`. It skips an output that already exists, and finds the original of a `-cutout` stem by dropping the suffix. Interiors and details are never listed.

- [x] **Step 4: Run it and look at every cut**

Run: `pnpm media:cutout`
Then build a contact sheet of all cut-outs on a magenta ground in the scratchpad and read it. A cut that eats part of an amp or cabinet is deleted and that photo is listed without `-cutout`. Show the user the sheet.

- [x] **Step 5: Curate the galleries**

For each Model propose 4 to 10 photos (front, back, angle, inside) as a contact sheet and ask the user to approve or swap. Never a "Clover-Amp" one. Write the approved `PhotoRef`s into `CATALOG`, point `front` at the `-cutout` stem where the cut passed, then run `pnpm media:cutout` again for any gallery `-cutout` and check those cuts too.

- [x] **Step 6: Generate the manifest**

First move every photo that must not be public into `<group>/unpublished/` and show the user the list: all the others get published, listed in the catalog or not.

Run: `pnpm media:images`
Expected: `public/media/<group>/` holds the AVIF and the manifest names them. Leave both for the user to commit together.

- [x] **Step 7: Verify**

Run: `pnpm test && pnpm static`
Add to `models.test.ts`: every `front` and `gallery` ref resolves with `mediaImageKey`. Expected: PASS.

### Task 5: The hidden parts, drawn in Google AI Studio

The front photo gives the head, grille and panel for real. Cabinet, valves and wiring are drawn, guided by Sergio's photos.

**Files:**
- Create: `docs/design/ai-prompts.md`

**Interfaces:**
- Consumes: the master canvas and `hero-head.png` from Task 4.
- Produces: `assets-sergio/ultraphonix/hero-{cabinet,valves,wiring}.png`, each transparent and with the master canvas's aspect ratio, and their manifest entries.

- [ ] **Step 1: Pick the model**

With the user, in their signed-in Google AI Studio, choose the best image model that runs with no billing. Nano Banana 3 is the one that splits layers natively, and Google's docs say AI Studio needs a paid key or a Pro or Ultra plan for it, so check what the account really offers. If AI Studio has no free image model, use the Gemini app's free quota. Never enable billing. Record the model and date in the doc.

- [x] **Step 2: Write `docs/design/ai-prompts.md`** with these prompts. Inputs: the master canvas first, then the real reference photo.

First, once, with the master alone (use the result only if the model returns real separate parts):
> Unstack this image. Put each visual element on its own transparent layer, positioned exactly where it appears in the original.

Cabinet:
> Image 1 is a guitar amplifier head. Show only its empty black tolex cabinet with handle and corner protectors, the front opening empty and dark. Same camera, same size, same position, same lighting. Everything else is flat solid pure green (#00FF00), no shadow. Do not redraw or restyle anything.

Valves and transformers (reference: `ultraphonix-06.jpg`):
> Image 1 is the amplifier head, image 2 is the real chassis of this amplifier seen from its valve side. Draw only that chassis as it sits inside the head of image 1, seen from image 1's camera. Keep exactly the valves, transformers and screws of image 2, the same number, shapes and positions. Add nothing. Same canvas size as image 1, everything else flat pure green (#00FF00), no shadow.

Wiring (reference: `ultraphonix-08.jpg`):
> Image 1 is the amplifier head, image 2 is the real wiring of this amplifier. Draw only the wiring board and chassis of image 2 at the position and angle it has inside the head of image 1. Keep every component, wire and colour of image 2. Add nothing. Same canvas size as image 1, everything else flat pure green (#00FF00), no shadow.

Acceptance, written in the doc: lay all layers over the master and nothing visibly doubles or drifts; count valves, transformers, controls and capacitors against the reference photo; no invented lettering; the user approves each part. At most 5 attempts a part.

- [ ] **Step 3: Cut and file the parts**

Cut the green with `rembg i`, pad to the master's aspect ratio without upscaling, save as `hero-<layer>.png`. A part that never passes is replaced by Sergio's real picture of it, masked onto the canvas (valves: the cut-out of `ultraphonix-06.jpg`; wiring: the crop of `ultraphonix-08.jpg` at 0.014, 0.18, 0.971, 0.617), and say so. The cabinet has no real stand-in: without it the hero ships with four parts.

- [ ] **Step 4: Run** `pnpm media:images`. Show the user the closed and the opened stack as two flattened pictures, and ask them to back up `assets-sergio/ultraphonix/hero-*.png`: it is gitignored, an AI part cannot be drawn again the same, and the next `media:images` run drops a layer whose original is gone.

---

## Phase 3: Frame and hero

### Task 6: Header, menus, language and theme

**Files:**
- Create: `src/features/navigation/components/{site-header,main-nav,mobile-nav,theme-toggle,locale-switch}.tsx`, `src/features/navigation/utils/localized-href.ts` (+ test), `src/shared/components/ui/{navigation-menu,sheet,dropdown-menu}.tsx` (generated), `e2e/header.spec.ts`
- Modify: `src/app/[locale]/layout.tsx`, translations, `knip.jsonc`, `e2e/home.spec.ts`

**Interfaces:**
- Consumes: `modelsOfKind`, `Link`, `getPathname`.
- Produces:
  - `SiteHeader()` (Server Component) passing `{ name, slug, kind }[]` to the client menus;
  - `localizedHref(pathname: string, params: Record<string, string | string[] | undefined>): AppHref` for the language switch, narrowing without casts.

- [x] **Step 1: Add the primitives**: `pnpm exec shadcn add navigation-menu sheet dropdown-menu`. Fix compiler errors as the scaffolding did for generated files.

- [x] **Step 2: Write the failing `e2e/header.spec.ts`**

Assertions:
- desktop: the Amplifiers trigger opens with Enter, lists the six names with `Kind.accessory` above Dumblelator, Escape closes and returns focus;
- phone (`E2E.VIEWPORT.PHONE`): the menu button opens a drawer with every link; choosing one closes it;
- the first Tab on any page focuses a skip link that moves focus to `#content`;
- on the Ultraphonix page (`address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", ...)`) the language link goes to the same Model's English address (this case is added `test.fixme` now and enabled in Task 9).

Run: `pnpm test:e2e e2e/header.spec.ts --project=chromium`. Expected: FAIL.

- [x] **Step 3: Build the header**

Menu order: Home, Lab, Amplifiers (drop-down), Cabinets (drop-down), Contacts; no Audio-video. The logo links home. The header is sticky, takes `--gutter-top`, `--gutter-left` and `--gutter-right`, and publishes its height as `--header-height`; the wrapper under it resets `--gutter-top` to `--page-gutter` so pages do not pad the notch twice. Touch targets 44px.

- [x] **Step 4: Move the logo out of Home** and update `e2e/home.spec.ts` to find it in the `banner` role.

- [x] **Step 5: Run** `pnpm test:e2e e2e/header.spec.ts e2e/safe-area.spec.ts && pnpm static`. Expected: PASS.

### Task 7: The exploding Ultraphonix

**Files:**
- Create: `src/features/hero/components/{home-hero,exploding-amp}.tsx`, `src/features/hero/styles/explode.css`, `e2e/hero.spec.ts`
- Modify: `src/app/[locale]/page.tsx`, `src/app/globals.css` (import `explode.css`), `src/features/media/components/media-image.tsx` (`MediaImageProps` loses its `export`), `docs/guides/code-style.md` (CSS: scroll animations sit in `@supports` with a complete still base, `animation-timeline` after the shorthand), translations, `knip.jsonc` (drop the `media-image.tsx` ignore and its entry; `youtube-video.tsx` stays an entry), `docs/guides/conventions.md` (owners list: `HERO`)

**Interfaces:**
- Consumes: `HERO`, `mediaImageKey`, `findMediaImageKey`, `MediaImage`.
- Produces: `HomeHero()` (Server Component, `Page as="section"` with `dark` and `min-h-0`, so it keeps the safe-area gutters; no client JavaScript).

- [x] **Step 1: Add the copy** to `it.json` under `Home.hero.<beat>.{title,body}` (eyebrow only on `intro`), then English from it.

| beat | title | body (it) |
|---|---|---|
| intro | `SITE.NAME`, the page's `h1`, not translated | Una piccola realtà alle porte di Bergamo che opera nel settore dell'amplificazione audio professionale per strumenti musicali. Laboratorio fondato da Sergio Assolari nel 2008. |
| valves | Interamente valvolari | Amplificatori ed elettroniche ispirati alle sonorità dei mitici Dumble Amplifiers. Valvole selezionate personalmente, trasformatori custom Heyboer, Michigan, USA. |
| wiring | Cablaggio point-to-point | Fili PTFE argentati, board in bachelite con occhielli (no turret board), condensatori e resistori scelti in base all'utilizzo, chassis in alluminio tagliato laser, anodizzato e serigrafato. |
| stage | Per live e studio | Estremamente dinamici e con armoniche avvolgenti, per il chitarrista professionista e amatoriale. Cabinet curati, anche belli da vedere. |

Eyebrow: `Bergamo, dal 2008`. Each part has a name, and a fact where `docs/content.md` gives one:

| `Home.parts.<part>` | name | fact |
|---|---|---|
| cabinet | Cassa | Curata, anche bella da vedere |
| valves | Valvole e trasformatori | Valvole scelte a mano, trasformatori Heyboer |
| wiring | Cablaggio | Point-to-point, fili PTFE argentati |
| panel | Pannello comandi | Due canali in bridge, riverbero |
| grille | Tela | none |

- [x] **Step 2: Write the failing `e2e/hero.spec.ts`**

Cases (measure the layers' boxes, never loaded pictures):
- reduced motion: the four headings are in order, every part name is visible (the cabinet's only when `findMediaImageKey(HERO.GROUP, HERO.LAYER.CABINET.STEM)` resolves), the stage's computed `position` is not `sticky`, and no two part pictures overlap;
- Chromium, motion on: the valves layer's computed `animationTimeline` is `--explode` (proves the minifier kept it);
- scrolled to the middle of the track: the valves layer's `ANCHOR` point is above the wiring layer's by more than 15% of the stage height; scrolled to the end: the head picture's `opacity` is `1` and the parts' is `0`;
- `E2E.VIEWPORT.PHONE_LANDSCAPE`: the stage is not sticky and every heading can be scrolled into view uncovered;
- with `**/*.avif` aborted: headings and part names stay visible and every picture has a non-empty alt.

Run: `pnpm test:e2e e2e/hero.spec.ts --project=chromium`. Expected: FAIL.

- [x] **Step 3: Build the still version first** (base styles, no motion): the head, then the parts pulled apart in one column, each with its leader line, name and fact, beats below. This is what old browsers and reduced motion get.

- [x] **Step 4: Add the motion in `explode.css`**

Layout: from `lg`, text column 42% and sticky stage 58% under the header; below `lg`, stage first (`height: clamp(18rem, 48svh, 26rem)`, opaque ground) and the text scrolling under it. Beats are plain flow blocks `clamp(24rem, 80svh, 44rem)` tall, the peak beat (`wiring`) the tallest. Every viewport unit sits between `rem` bounds (`code-style.md`, iOS Safari), and colours mix `in srgb`. All layers sit at `inset: 0` in one box with the master canvas's `aspect-ratio`, so closed they rebuild the photo. Behind the amp, the Model's name in huge Russo One (`aria-hidden`, from `CATALOG`) moves slower than any part, so the cabinet passes in front of it. Leader lines and labels hang from each layer's `ANCHOR` and travel with it.

The contract:

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) and (min-height: 31rem) {
    .explode-track { view-timeline: --explode block; }
    .explode-stage { position: sticky; container-type: size; perspective: 1000px; }
    .explode-layer-valves {
      animation: explode-valves linear both;
      animation-timeline: --explode;
      animation-range: contain 0% contain 100%;
    }
    @keyframes explode-valves {
      0%, 6% { opacity: 0; transform: translate3d(0, 0, 0); }
      32%, 70% { opacity: 1; transform: translateY(-18cqh) rotateX(26deg); }
      94%, 100% { opacity: 0; transform: translate3d(0, 0, 0); }
    }
  }
}
```

Every layer follows the same stops. Starting travel: cabinet -34cqh, valves -18cqh, wiring 0, panel +18cqh, grille +30cqh. The head fades out from 6% to 14% and back from 88% to 94%, while the parts stacked under it give the same picture. Leader lines, names and facts fade in from 32% to 40%. A radial glow plane behind moves -6cqh, slower than any part. Tune travel on screenshots; keep the stops.

- [x] **Step 5: Images.** The head is the page's `lcp` `MediaImage`; layers pass `sizes="(min-width: 64rem) 40vw, 80vw"`. Alt text comes from `Home.parts`.

- [x] **Step 6: Run** `pnpm test:e2e e2e/hero.spec.ts e2e/safe-area.spec.ts && pnpm static`. Expected: PASS on all projects.

- [x] **Step 7: Look at it.** Screenshot six scroll positions at 1440x900 and 390x844 on `pnpm preview`, read them, fix overlaps and unreadable labels, then run impeccable `critique` on `src/features/hero/components/home-hero.tsx` and apply what the journey doc supports. Show the user.

---

## Phase 4: Pages

### Task 8: The rest of Home, reveals and card tilt

**Files:**
- Create: `src/features/catalog/components/model-card.tsx`, `src/shared/styles/motion.css`, `e2e/home-sections.spec.ts`
- Modify: `src/app/[locale]/page.tsx`, `src/app/globals.css`, translations

**Interfaces:**
- Produces:
  - `ModelCard({ slug, ...props }: { slug: ModelSlug } & ComponentProps<"article">)`: picture, name as heading, `specs.power` when present, one link covering the card;
  - classes `.reveal` and `.tilt`.

- [x] **Step 1: Write the failing e2e**: after the hero, in order: `h2` Lab services (link to `/laboratorio`), `h2` amplifiers with six cards, `h2` cabinets with two, a contact block with the `tel:` and `mailto:` links, then `contentinfo`. With reduced motion every card has `opacity: 1` without scrolling to it.

- [x] **Step 2: Run it.** Expected: FAIL.

- [x] **Step 3: Build the sections**, each inside the safe-area gutters (`Page as="section"` or the `--gutter-*` variables), and `motion.css`:
  - `.reveal`, inside `@supports` and no-preference: `view()` timeline, `animation-range: entry 0% cover 25%`, opacity 0 to 1 and `translateY(1.5rem)` to 0;
  - `.tilt`, under `(hover: hover)` and no-preference: on `:hover` and `:focus-within`, `perspective(900px) rotateX(3deg) rotateY(-4deg)` and the picture `scale(1.04)`, 300ms. Focus also shows the ring.

The page ends on the contact block, large and calm, before the footer.

- [x] **Step 4: Run** `pnpm test:e2e e2e/home-sections.spec.ts e2e/home.spec.ts e2e/safe-area.spec.ts && pnpm static`. Expected: PASS.

### Task 9: Index and Model pages with the photo morph

**Files:**
- Create: `src/app/[locale]/amplifiers/page.tsx`, `src/app/[locale]/amplifiers/[model]/page.tsx`, `src/app/[locale]/cabinets/page.tsx`, `src/app/[locale]/cabinets/[model]/page.tsx`, `src/features/catalog/components/{model-detail,model-grid,spec-table,photo-gallery}.tsx`, `e2e/models.spec.ts`
- Modify: `model-card.tsx`, `src/app/sitemap.ts`, `src/features/metadata/utils/app-metadata.ts` (adds `modelMetadata(path: AppHref, name: string): Promise<Metadata>`: a Model's name is a title that is not translated), `motion.css`, `e2e/safe-area.spec.ts` (`ADDRESS` moves to `e2e/utils/safe-area.ts`, exported, composed with `address`), `e2e/header.spec.ts` (enable the fixme), translations

**Interfaces:**
- Consumes: `modelsOfKind`, `modelBySlug`, `mediaImageKey`, `ModelCard`.
- Produces:
  - `ModelGrid({ kinds }: { kinds: readonly ModelKind[] })`;
  - `ModelDetail({ model })`: used by both `[model]` pages, so jscpd sees one;
  - `SpecTable({ specs })`: a `dl`, one row per present key;
  - `PhotoGallery({ photos }: { photos: readonly PhotoRef[] })`.

- [x] **Step 1: Write the failing `e2e/models.spec.ts`**

- `address(ROUTE.AMPLIFIERS.MODEL.PATH, "it", { model: "ultraphonix" })`: `h1` is the catalog's name, a `dl` with `Specs.power` and no `Specs.mains` row, no text "undefined", a contact link to WhatsApp;
- a cabinet under amplifiers, an amplifier under cabinets and an unknown slug (composed with `address`): status `HTTP.STATUS.NOT_FOUND` and the localized not-found heading;
- clicking the Ultraphonix card on Home lands on its page (the morph itself is not asserted);
- the sitemap lists every Model in both languages.

- [x] **Step 2: Run it.** Expected: FAIL.

- [x] **Step 3: Build the pages**

`generateStaticParams` over `modelsOfKind` for the section; an unknown slug calls `notFound()`, as the catch-all route does. Pictures sit on the page ground, no baked backdrop.

- [x] **Step 4: Add the morph**

Read `node_modules/next/dist/docs/app/guides/view-transitions.md` (steps 1 and "Respecting reduced motion"). Wrap the card picture and the Model page's front picture in `<ViewTransition name={`model-${slug}`} share="morph" default="none">`; put `::view-transition-group(.morph) { animation-duration: 400ms; }` and the reduced-motion rule in `motion.css`.

- [x] **Step 5: Run** `pnpm test:e2e e2e/models.spec.ts e2e/header.spec.ts e2e/safe-area.spec.ts && pnpm build:worker && pnpm static`. Expected: PASS and the Worker under 3 MiB.

---

## Phase 5: Quality

### Task 10: Accessibility, design audit and the real phone

**Files:**
- Create: `e2e/a11y.spec.ts`
- Modify: `package.json` (`@axe-core/playwright` ^4.14.1), `docs/content.md` (Open points), whatever the audits find

- [x] **Step 1: Write `e2e/a11y.spec.ts`**

For every page from `appRoutes` (with `ADDRESS` from `e2e/utils/safe-area.ts`), in both languages for Home and one Model page:
- axe with tags `wcag2a`, `wcag2aa`, `wcag22aa` reports no violation, in `colorScheme` light and dark;
- at 320px width, `document.documentElement.scrollWidth <= clientWidth`;
- exactly one `h1`, and headings never skip a level.

- [x] **Step 2: Run it** and fix each violation at its source. Never disable a rule.

- [x] **Step 3: Keyboard pass**: Tab through Home, a drop-down, the drawer and one Model page; focus is always visible and never hidden under the sticky header (`scroll-margin-top: var(--header-height)`).

- [x] **Step 4: Run impeccable `audit`, then `polish`**, on `src/features` and `src/app`. Apply findings that the journey doc and Global Constraints support; list the rest to the user.

- [x] **Step 5: Feel check** (scroll-craft `feel.md` §6): scroll Home once, top to bottom, write one word per section, compare with `docs/design/journey.md`, fix the page where they disagree.

- [x] **Step 6: Record in `docs/content.md` Open points**: Audio-video waits for files and a YouTube link; ask Sergio about "Clover-Amp"; a head photo of one Overdrive Special taken apart would allow a second explode.

- [x] **Step 7: Final gate**

Run: `pnpm check && pnpm build:worker && graphify update .`
Expected: exit 0.

- [ ] **Step 8: Ask the user to try it on a real iPhone and Android phone** (`pnpm preview` or the test Worker). Headless browsers cannot judge scroll feel. Fix what they report.

## Documentation checked

- `AGENTS.md`: applied. Subagent prompts carry the graphify rule (plan header), the graph is refreshed after the code (Task 10), new rules land in guides (Tasks 1, 3, 7).
  > Before touching an area, read its guide. A new rule goes in its guide; this
  > - After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- `CLAUDE.md`: applied. It only imports `AGENTS.md`, so no rule is written into it.
  > @AGENTS.md
- `CONTEXT.md`: applied. Model, Model kind with `accessory`, and Group as a Model's slug (Tasks 3, 4, 6).
  > Whether a Model is an amplifier, a cabinet or an accessory (a unit that works
  > The name media files are filed under: a Model's slug, a version of a Model
- `docs/adr/0001-media-pipeline.md`: applied. Cut-outs are new originals that go through the same script and committed manifest; only server code reads the manifest (Tasks 4, 7, 9).
  > **Committed files, served as static assets.** The AVIF (and the audio) are
  > The manifest and `public/media/` have to be committed together after every
- `docs/adr/0002-language-routing-through-proxy.md`: applied. Translated addresses go through the proxy and are proved on the Worker first, with the documented fallback (Task 2). The ADR gained that consequence in this run.
  > If the proxy misbehaves on Workers, switch to the fallback:
- `docs/adr/0004-static-only-on-workers-free.md`: applied. Static params for every Model page and a Worker size check (Tasks 2, 9, 10).
  > Every route is built ahead of time with `generateStaticParams`.
  > The Worker must stay under 3 MiB gzipped, which rules out heavy server-side
- `docs/agents/domain.md`: applied. The new term went into the glossary and the ADR consequence was written down, not applied silently.
  > If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:
- `docs/content.md`: applied. Italian copy as source, specs only where the document gives them, links-only contacts (Tasks 2, 3, 7, 10).
  > The Italian copy below is the source text, kept as he
  > Every Model below has a photo folder
- `docs/brief.md`: applied. A showcase with no cart, drop-downs for amplifiers and cabinets (Tasks 6, 9).
  > CIAO  ,  DI SEGUITO DEI SITI DA PRENDERE SPUNTO, OVVIAMENTE SONO SITI E-commerce  , ma a me non interessa farli con il carrellino, solo sito-vetrina.
- `docs/guides/code-style.md`: applied. CSS motion, wrapper props, narrowing instead of casting, bounded viewport units and `srgb` mixes (Tasks 6, 7, 8).
  > - Motion is CSS, behind `motion-safe:` where it is not essential.
  > - **Narrow instead of casting**, in this order:
  > - **iOS Safari:** set `WebkitBackdropFilter` beside `backdropFilter`, mix
- `docs/guides/conventions.md`: applied. `CATALOG`, `HERO` and `MEDIA.CUTOUT` are nested owners, keys sorted, types from zod, no literal paths (Tasks 2, 3, 4, 7).
  > - **Constants are one nested object per owner**, named so the first word says
  > - **The type comes from zod.**
  > An object literal cannot read its own keys: shared pieces are file-local
- `docs/guides/testing.md`: applied. Tags, copy from the translations, statuses through `HTTP`, e2e on the Worker build.
  > - **Copy** is read from its source: the translations JSON (`src/features/i18n/translations/*.json`) and `SITE`, never retyped.
  > - **Statuses and headers** are written through `HTTP` (`src/shared/constants/http.ts`), never as numbers or strings.
- `docs/guides/tooling.md`: applied. Installed Next docs are read before the morph, impeccable lives in `.claude/skills/`, knip ignores are removed once used (Tasks 1, 7, 9).
  > For Next.js, read the docs that ship with the installed version first:
  > Shared instructions go in `AGENTS.md`; each `CLAUDE.md` beside one is only
- `docs/guides/deployment.md`: applied. Media is committed, no upload step; every account step stays with the user (Before Task 1, Tasks 4, 5).
  > Done by Iso, by hand. An agent never runs these.
- `docs/design/journey.md`: applied. The feeling curve, the peak and the motion rules shaped the hero, the sections and the feel check (Tasks 7, 8, 10).
  > - CSS only: no animation library, no animated component registry.
  > - Everything non-essential sits behind
- `docs/design/ai-prompts.md`: applied. Written in this run (Task 5); the stand-ins and the hand masks are recorded there.
  > At most 5 attempts a part.
- Not applicable: `.claude/skills/vercel-composition-patterns/AGENTS.md`, `.claude/skills/vercel-composition-patterns/README.md`, `.claude/skills/vercel-react-best-practices/AGENTS.md`, `.claude/skills/vercel-react-best-practices/README.md`, `.claude/skills/vercel-react-view-transitions/AGENTS.md`, `.claude/skills/vercel-react-view-transitions/README.md` (vendored text of the skills, applied through the skills themselves: see Framework skills review).
- Not applicable: `docs/adr/0003-git-hooks-in-husky.md` (no hook changes), `docs/agents/README.md`, `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` (the plan files no GitHub issues).

## Compliance review

Reviewer: fresh subagent

- [x] The Model is Rocker, not Rocket (owner, 2026-12-10): `assets-sergio/rocker` gives the `rocker` Group; the rename step is dropped
- [x] catalog order could not survive Biome's key sorting; conventions.md, "Keys are sorted A to Z"; order moved to `CATALOG.SLUG`, `ModelSlug` from `z.literal` (Task 3)
- [x] `AppHref` broke unlisted callers; added to Task 2's files, `path || ROOT` fallback dropped
- [x] exports only tests read would fail knip; tooling.md, "An export only tests read is tagged"; Global Constraints and Task 7
- [x] `MediaImageProps` export left unused; tooling.md, "one read only in its own file loses `export`"; Task 7
- [x] `placeWithin` float test, missing home in `src/`; testing.md, "Tests sit beside what they test"; later removed, full-canvas layers need no placing (Task 4)
- [x] e2e required the optional shell's name; Task 7
- [x] `ADDRESS` was local to one spec; moved to `e2e/utils` (Task 9)
- [x] "commit the manifest" against "No step commits"; Task 4
- [x] shell photo never uploaded; deployment.md, "`pnpm media:upload`"; Task 5
- [x] route literals; conventions.md, "A path is never a string literal"; `ROUTE` owner (Task 2)
- [x] header, hero and Home sections without side gutters; Tasks 6, 7, 8
- [x] English words in spec values; Task 3
- [x] gallery cut-outs never cut; Task 4
- [x] motion rules recorded only in a design doc; AGENTS.md, "A new rule goes in its guide"; code-style.md in Task 7
- [x] `bluesmaster` Group against the glossary; CONTEXT.md updated in this run

- [x] Revision after the reference video: hero tasks 4, 5 and 7 now split one master picture into parts; self-checked against the guides, no second fresh review
- [x] Revision after the scaffolding moved media from R2 to committed static files (ADR 0001): constraints, Review Focus 2, tasks 4 and 5 and the quotes updated; the review items above that name `media:upload` are history; self-checked, no second fresh review

Implementation review (2026-12-11), one fresh subagent over the whole diff:

- [x] `dumblelator-02`, a second "Clover-Amp" photo, was listed; unlisted, set aside and republished
- [x] hero callouts cut off at tablet and laptop sizes; narrower box and labels, tested at five sizes
- [x] two `biome-ignore`; conventions.md, "Never add a `biome-ignore`"; `inSequence`
- [x] blocked-picture test could not fail; asserts visibility, Model page case added
- [x] an interrupted cut was kept as finished; written aside and renamed
- [x] hand masks recorded only in the ledger; ai-prompts.md and deployment.md
- [x] blur placeholder painted dark boxes behind cut-outs; `MediaImage` `cutout`
- [x] part facts gone on a narrow pinned stage; read out there, not drawn (no room), drawn when still
- [x] speakers overstated; label now says mainly (docs/content.md)
- [x] gallery alt text said nothing; code-style.md, "`alt` text says what the picture shows"; a `view` per photo
- [x] class lists as constants and copied; code-style.md, "A class is never a constant"; inlined, `PageHeading`
- [x] loose constants and twice-built URLs; conventions.md, "A constant has one home"
- [x] literal paths and a retyped name; conventions.md, "A path is never a string literal"
- [x] catalog schema in `utils/`; conventions.md, "beside its owner's file"; moved to `constants/`
- [x] Home sections replaced the page gutters; padding moved inside
- [x] `scale` animated; drawer and menus moved under reduced motion; shadows against DESIGN.md
- [x] card focus lost in forced colours; `outline-hidden`
- [x] language switch tested one way only; round trip
- [x] impeccable launcher undocumented; tooling.md
- [x] stale: CONTEXT.md, ADR 0004, knip.jsonc, code-style.md

Framework skills review (2026-12-11), one fresh subagent against the Vercel and
Next.js skills added to the repo (`docs/guides/tooling.md`, Framework skills):

- [x] model-card.tsx; web-design-guidelines, above-fold images get priority; index pages fetch their first row at once
- [x] model-list.tsx; next-bundle-optimizer, no catalog in the browser; menus take `{ accessory, name, slug }`
- [x] site-header.tsx; vercel-react-view-transitions, isolate the persistent header; `view-transition-name: site-header`
- [x] exploding-amp.tsx; web-design-guidelines, alt text; each part's `alt` describes the picture, not its caption
- [x] site-footer.tsx; web-design-guidelines, safe areas; footer takes the gutters
- [x] mobile-nav.tsx; web-design-guidelines, touch; `overscroll-contain` on the drawer
- [x] navigation-menu.tsx (generated); this plan, "transform and opacity only"; no `transition-all`, no animated position or size
- [x] translations, page-heading; writing-guidelines, curly apostrophes and balanced headings
- [x] locale-document.tsx; vercel-react-best-practices, `server-serialization` (all messages go to the browser); kept: allonfire's `AOFLocaleDocument` does the same and project convention outranks the skill

Not applicable: `next-cache-components-*` and `next-partial-prefetching-*` (flags
off by design, every page static), `next-performance` (no slowness to chase),
`next-dev-loop` (needs `agent-browser`, not installed),
`vercel-composition-patterns` (no finding).

## Implementation Log
- Implemented: 2026-12-11T11:08:24Z
- Workspace: fresh branch — feat/showcase-site
- Committed: no — awaiting user review
- Open for the user: Task 5 Steps 1, 3, 4 (AI Studio parts), Task 10 Step 8 (real phones)

### Hero refinements, 2026-12-11 (Iso's requests, after the stamp)

- No text on the explosion; it starts closed and ends apart; 25 loose
  components, thrown unevenly, staggered, some in front of the amp.
- The hero follows the theme; words are larger and animate in; beats are closer.
- No scrollbar is drawn; a red line under the header follows the hero's scroll.
- A V-shaped burst was tried and reverted at Iso's request.
- Task 5 Steps 1, 3 and 4 (AI pictures) were done by the agent in Google AI
  Studio; `docs/design/ai-prompts.md` records them.
- Checks: `pnpm static` clean, unit 99, browser 10, e2e 510, Worker 2399.74 KiB.
- Later the same day: the burst ends at about two thirds of the scroll; the amp
  starts low right with other gear behind it; text in full ink, set in, over a
  scrim; a red-to-ink sweep on titles; motion styles split into
  `explode-motion.css` and `explode-words.css`.
- Then: other gear tucked behind the closed amp; light and dark each one ground
  site-wide; `max-w-5xl` for pages and header; desktop root text 112.5%; no
  halo behind text, the picture fades instead on phones.
- Checks after that: `pnpm static` clean, unit 99, browser 10, e2e 563 passed
  and 1 flaky (`header.spec.ts` language link), Worker 2393.82 KiB.
- Then: first words mid screen, closed amp and gear low right; shorter beat
  copy under `lg`; the phone wash lifts as the amp opens.
- Then, for tall phones: under `lg` the words stand at the top and the closed
  amp and gear, larger, at the foot.
- Then: all the gear on every screen, huddled and overlapping; more room for the
  words from `lg` to `xl`; shadowed, medium-weight text; a red band that travels
  with each title; beats that fall back and follow close; the scrim only after
  the first scroll; the amp cut-out's bottom edge rebuilt.
- Checks after that: `pnpm static` clean, unit 99, browser 10, e2e 639 passed
  and 3 flaky (PWA offline twice, header language link), Worker 2395.27 KiB.
