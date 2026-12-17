# The home page's journey

How the home page should feel as it is scrolled. Spec:
`docs/superpowers/specs/2026-12-10-showcase-site-design.md`. Design rules:
`DESIGN.md`.

## Tell someone

It's the site where the amp bursts into its parts while you read how it is
built.

## Feeling curve

1. Recognition: the assembled head, lit.
2. Curiosity: it starts to open as the text turns to how it is built.
3. Trust (the peak): fully apart, the longest scroll.
4. Resolve: the page releases, the amp left open.
5. Range: Model cards arriving.
6. Intimacy: one calm block with Sergio's number, mail and the form, then the
   footer.

## The peak

Fully apart: layers and loose components, some in front of the amp and some
behind. It holds the longest scroll on the page.

## Signature move

The amplifier opens as the visitor reads how it is built.

## Copy rules

- Italian is the source (`docs/content.md`), typos fixed; English is written
  from it.
- No em dash in visible text, no "scroll" cue or arrow, no section counters, at
  most one eyebrow per three sections.

## Motion rules

- CSS only: no animation library, no animated component registry.
- Everything non-essential sits behind
  `prefers-reduced-motion: no-preference`; animate `transform` and `opacity`,
  plus `clip-path` and `translate` for the hero's words.
- Scroll animations sit inside `@supports (animation-timeline: view())`, and the
  base styles are the complete still page.
- The last screen resolves on the contact block instead of trailing into the
  footer.
