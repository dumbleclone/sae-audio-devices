---
name: SAE Audio Devices
description: Hand-built valve amplifiers, shown in a dark, warm workshop.
colors:
  primary-day: "#b8322b"
  primary-night: "#e64f47"
  ground-day: "#fafafa"
  ground-night: "#0d0d0d"
  ink-day: "#0d0d0d"
  ink-night: "#ffffff"
  card-day: "#ffffff"
  card-night: "#282828"
  muted-ink-day: "#5c5c5c"
  muted-ink-night: "#a3a3a3"
  toast-success: "#1b5e3b"
  toast-error: "#a3231c"
typography:
  display:
    fontFamily: "Russo One, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 400
  body:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 400
rounded:
  md: "6px"
---

# Design System: SAE Audio Devices

The tokens live in `src/shared/styles/theme.css`. Where this file and the code
disagree, the code is right.

## Overview

**Creative North Star: "The workshop at night"**

A black bench, one warm light, and an amplifier in the middle of it. The red is
Amplified Nation's, used sparingly: a link, a focus ring, a single mark. Text
is short and set beside the object, never over it.

**Key Characteristics:**

- The home hero is dark in both themes; every other section follows the theme.
- Real photos on the page's ground, with no baked backdrop.
- Motion is CSS, and a page is complete without it.

## Colors

Near-black, near-white and one red; a green marks only a sent Message.

- **Valve red** (`#b8322b` day, `#e64f47` night): links, focus ring, accents.
- **Ground and ink** (`#fafafa` on `#0d0d0d`, swapped at night): the page.
- **Card** (`#ffffff` day, `#282828` night): menus and raised blocks.
- **Muted ink** (`#5c5c5c` day, `#a3a3a3` night): secondary text, on the
  ground and on cards.
- **Toast fills** (`#1b5e3b` green, `#a3231c` red, both themes): the toast
  that says a Message was sent, or that it failed, is filled with its colour
  under white words at 7:1 or more, as allonfire's are.

## Typography

**Display:** Russo One, for `h1` to `h3` and the Model's name.
**Body:** Poppins 400, 500 and 600.

Headings step down one level at a time.

## Layout

Pages keep a gutter of at least 24px and clear of notches (`--gutter-*` in
`base.css`). Stacked on a phone; from `lg` the hero splits into a text column
and the amplifier.

## Elevation & Depth

A light box shadow lifts the Model and Lab service cards, and on a Model's page
its fact cards and photos; otherwise no box shadows on a page (menus and the
drawer keep shadcn's). Depth comes from tonal layers and, in the hero, from planes
that move at different rates: glow behind, then the Model's name, the amplifier's
parts and their labels.

## Shapes

Small corners (6px). Hairline borders from `--border`.

## Components

shadcn `base-nova` on Base UI for menus, drawer and buttons; native elements
where they are the right semantics. Touch targets are at least 44px.

## Do's and Don'ts

### Do:

- **Do** keep text beside the amplifier, readable at every scroll position.
- **Do** animate `transform` and `opacity` only, behind
  `prefers-reduced-motion: no-preference`.

### Don't:

- **Don't** write an em dash in visible text, a "scroll" cue or arrow, or a
  section counter.
- **Don't** put more than one eyebrow in three sections.
- **Don't** show an invented, removed or altered part of an amplifier.
