# SAE showcase site: design

## Intent

Turn the empty home page into Sergio's showcase: who SAE is, what the lab does,
every Model, and how to get in touch. The memorable moment is on the home page:
as the visitor reads how an Ultraphonix is built, the amplifier opens into its
real parts and closes again. Italian first, English second, accessible, and
€0 to run.

The completed "tell someone" sentence (scroll-craft's test): *it's the site
where the amp comes apart while you read how it is built, and closes when you
are done.*

## Goals

- Home: dark scroll hero with the Sergio's text beside the exploding amp, then
  Lab services, Model cards and contacts.
- Pages: Lab services, Amplifiers (index and one page per Model), Cabinets
  (index and one page per Model), Contacts.
- Header with a drop-down per Model kind on desktop and a drawer on phones,
  language and theme switches.
- Motion: the explode, section reveals, card tilt and zoom, the card photo
  gliding into its Model page.
- Product photos of amps and cabinets without their home or lab background.
- Accessible: WCAG 2.2 AA, keyboard complete, usable with motion off.

## Non-goals

- Audio-video page and any audio player (a later plan; not in the menu).
- Domain, DNS, Email Routing, a contact form.
- Shop features of any kind.

## Anti-goals

- An invented or altered part in any picture of a hand-built amplifier.
- Motion that blocks reading, traps scroll, or is the only way to get content.
- A page that looks like a template.

## Constraints

- Static pages on Workers free, Worker under 3 MiB gzipped (ADR 0004).
- Photos are pre-sized AVIF committed in `public/media/`, served by the site
  through the committed manifest (ADR 0001).
- "Motion is CSS, behind `motion-safe:` where it is not essential"
  (`docs/guides/code-style.md`).
- The scaffolding branch `feat/app-scaffolding` lands before this work starts.

## Approaches

### The explode

- **A. Layered pictures moved by CSS on scroll** (chosen by the user). Real
  parts from real photos, no library, light, text stays real text. Parts move
  like cards and cannot rotate.
- **B. AI video cut into frames and scrubbed by scroll** (scroll-craft's way).
  Most cinematic, but a video model invents wiring and parts, weighs several
  MB, needs JavaScript and breaks "Motion is CSS". Rejected.
- **C. Real-time 3D model.** Someone has to model the amp, and it is the
  heaviest on phones. Rejected.

### The hero layout

- **Pinned screen, text swaps** in step with the amp. More cinematic, text must
  stay short. Rejected.
- **Text scrolls normally, amp stays beside it** (chosen by the user after
  trying both). Plain document flow, nothing fades away, long text fits. On a
  phone the amp sits on top and the text scrolls under it.

### Mood

Mockups of three moods were shown (workshop at night, loud stage, clean
catalogue). The user answered with their own hero: little text on the left, a
smaller amp exploding on the right, one column on a phone, and a hero that
releases into the rest of the site. The dark, warm workshop look carries it
(builder's call).

## Decisions

### Look and journey

- The hero is dark in both themes; every other section follows the theme
  (builder's call). Palette and fonts stay as `theme.css` has them.
- Feeling curve, one line per section:
  1. Recognition: the assembled head, lit, in the dark.
  2. Curiosity: it starts to open as the text turns to how it is built.
  3. Trust (the peak): every part apart and named, the longest scroll.
  4. Resolve: it closes.
  5. Range: Model cards arriving.
  6. Intimacy: one calm block with Sergio's number and mail, then the footer.
- Depth: the glow behind, the amp layers and the labels move at different
  rates (scroll-craft `hero-depth.md`).
- Rules borrowed from scroll-craft: no "scroll" cue or arrow, no section
  counters, at most one eyebrow per three sections, no em dash in visible copy,
  animate `transform` and `opacity` only, the last screen resolves instead of
  trailing into the footer.
- impeccable owns the design rules: it is installed into the project's skills
  and writes `PRODUCT.md` and `DESIGN.md` before any page. taste-skill is not
  added.

### The explode

- Hero Model: Ultraphonix. Its front, wiring side and tube side are shot
  straight on with the same light (chosen by the user from the photos).
- One picture split into its parts, after the video the user sent
  (<https://www.youtube.com/watch?v=7DuqiSJj5kA>): closed, the parts rebuild the
  real front photo; apart, each has a leader line, a name and one fact, and the
  Model's name in huge type sits behind. From the top: cabinet, valves and
  transformers, wiring, control panel, grille.
- Every part is the whole canvas with a transparent ground, so they stack with
  no positioning.
- Panel and grille are the photo's own pixels. Cabinet, valves and wiring
  cannot be seen from the front: they are drawn by the best image model that
  runs free in Google AI Studio (user's choice), guided by Sergio's photos of
  those parts and checked against them. A part that fails is replaced by the
  real photo.
- Progressive enhancement: without scroll timelines
  (Chrome 115, Safari 26, Firefox 159 have them) or with reduced motion, the
  parts are a still, labelled diagram and nothing is pinned.

### Photos

- Backgrounds are removed on the Mac with rembg (BiRefNet), run through `uvx`;
  nothing is uploaded and nothing is added to `package.json`. A cut that eats
  part of the amp is dropped and the original is shown.
- Only front and angled product shots are cut; interiors and details stay as
  they are.
- Photos are curated per Model. Those branded "Clever-Amp" stay off the site
  until Sergio says what that name is.
- AI Studio prompts live in a doc in the repo. Whether AI Studio's image models
  are free is checked first; the Gemini app and Google Flow are the fallbacks.

### Pages

- Addresses are translated per language (`/amplificatori/ultraphonix`,
  `/en/amplifiers/ultraphonix`), chosen by the user. The proxy does the
  rewrite, so it is proved on the Worker build before pages depend on it.
- The Dumblelator is a third Model kind, accessory (`CONTEXT.md`), listed in the
  Amplifiers drop-down under its own label (chosen by the user).
- A Model page: name, front photo, specs table, gallery, a contact button.
  Bluesmaster is a version of Overdrive Special and its photos join that page.
- The card photo glides into the Model page with React's `<ViewTransition>`
  (built into Next 16, React 19.3).
- Contacts: WhatsApp, phone, mail and socials as links.
- Components: shadcn `base-nova` on Base UI for the drop-down, drawer and
  buttons; native elements where they are the right semantics. No animation
  component registry: they bring a motion library.

### Accessibility

- Real headings and text in reading order; the hero's pictures have alt text
  and each part's name is text.
- Skip link, visible focus, 44px targets on touch, drop-down and drawer by
  keyboard (Base UI).
- An axe run in Playwright over every page, in both themes, and a reduced-motion
  check of the hero.

## Prior art

- <https://github.com/nateherkai/scroll-craft> (MIT): method, not engine. It
  builds standalone HTML; we port its journey, depth and verification rules.
- <https://github.com/pbakaus/impeccable>: design commands.
- <https://bludotone.com>: lists the named parts as proof of build quality.
- <https://two-rock.com>: a labelled specs block per amp.
- <https://amplifiednation.com>: demo and manual buttons on the product page.
- <https://atomamps.it>: Italian spec list with valve types and weights.
- <https://www.welagen.com/about/>: the numbered "how an order goes" story.
- None of the five showed scroll or 3D effects in its page markup.
- <https://react-view-transitions-demo.labs.vercel.dev>: the photo morph.
- Galleries to browse for taste, not to copy: <https://www.awwwards.com>,
  <https://godly.website>, <https://www.lapa.ninja>,
  <https://tympanus.net/codrops/>.

## Left to the builder

- Exact travel distances, timings and breakpoints of the explode, tuned on
  screenshots at several scroll positions, desktop and phone.
- Which photos each gallery shows, proposed as a contact sheet for the user.
- English copy, written from Sergio's Italian.
