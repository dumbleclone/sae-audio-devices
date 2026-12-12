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

- Home: scroll hero with Sergio's text beside, and partly over, the exploding
  amp, then Lab services, Model cards and contacts.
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
- Domain, DNS, Email Routing, a contact form (a later plan; how the form
  sends is decided in `docs/adr/0005`).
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

- The hero follows the theme like every section (user's choice): night
  `#0d0d0d` with a red glow, day a warm paper (`#f8f5f0`) with shadows under
  the amp and parts. That ground is every page's, so nothing changes shade
  where the hero ends. Palette and fonts stay as `theme.css` has them.
- One content width, `max-w-5xl`, for every page and the header's contents
  (allonfire's form page, one step wider at the user's request). On a desktop
  the root text is 112.5%. No scrollbar is drawn
  anywhere; a red line under the header shows how far the hero is read.
- Feeling curve, one line per section:
  1. Recognition: the assembled head, lit.
  2. Curiosity: it starts to open as the text turns to how it is built.
  3. Trust (the peak): fully apart, the longest scroll.
  4. Resolve: the page releases, the amp left open.
  5. Range: Model cards arriving.
  6. Intimacy: one calm block with Sergio's number and mail, then the footer.
- Depth: the glow, the layers and the loose parts move at different rates;
  some parts pass in front of the amp, larger and shadowed, others behind
  (scroll-craft `hero-depth.md`).
- Words are large, with a shadow of the ground behind each letter; text rises
  on load and with the scroll and falls back as it leaves. A soft band of red
  crosses each title for as long as it is on screen. On a narrow screen they
  read two pixels over the type scale. The blocks follow close on each other;
  the first screen holds only the opening one.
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
  (<https://www.youtube.com/watch?v=7DuqiSJj5kA>): it starts as the real front
  photo and ends fully apart at the end of the hero scroll. From the top:
  cabinet, valves and transformers, wiring, control panel, grille. Around them
  25 loose components are thrown unevenly: own angle, size and launch moment.
- The explosion is a picture only, with no names, leader lines or huge type on
  it (user's choice). The words are the main thing and may lie over it.
- Closed, the amp sits low and to the right, with other SAE gear huddled behind
  it on every screen: each piece overlaps a neighbour a little, nothing floats,
  and all of it leaves as the amp opens. The amp moves to its open place as it
  parts, is fully apart by about two thirds of the scroll, holds there, and
  fades back, much further on paper than at night, so the words stay readable.
  No halo or band is drawn round the words, and the desktop scrim arrives only
  with the scroll, so it never washes out the closed amp.
- On a desktop the first words stand mid screen, the closed amp and gear in
  the low right. From `xl` nothing sits under a line; on a narrower desktop and
  a tablet the words take more room and a letter may cross the gear. Under `lg`
  the words stand at the top and the gear, as big as the screen takes, near the
  foot; a taller screen brings both in from its edges. On a phone nothing sits
  under a line, and every beat has shorter copy (`Home.hero.*.short`), cut from
  Sergio's own, to leave the picture room; a tablet has the full copy.
- Every part is the whole canvas with a transparent ground, so they stack with
  no positioning.
- Panel and grille are the photo's own pixels. Cabinet, valves and wiring
  cannot be seen from the front: they are drawn by the best image model that
  runs free in Google AI Studio (user's choice), guided by Sergio's photos of
  those parts and checked against them. A part that fails is replaced by the
  real photo.
- Progressive enhancement: without scroll timelines
  (Chrome 115, Safari 26, Firefox 159 have them) or with reduced motion, the
  amp stands still and apart, and nothing is pinned.

### Photos

- Backgrounds are removed on the Mac with rembg (BiRefNet), run through `uvx`;
  nothing is uploaded and nothing is added to `package.json`. A cut that eats
  part of the amp is dropped and the original is shown.
- Only front and angled product shots are cut; interiors and details stay as
  they are.
- Photos are curated per Model. Those branded "Clover-Amp" stay off the site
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
