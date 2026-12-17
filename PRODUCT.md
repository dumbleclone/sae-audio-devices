# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Guitarists, professional and amateur, who play live and in the studio and want
a hand-built valve amplifier or speaker cabinet, or need their own amp
repaired or modified. They look at the work, then get in touch with Sergio.

## Product Purpose

The showcase site of SAE Audio Devices, Sergio Assolari's workshop near
Bergamo, founded in 2008. It shows who SAE is, what the lab does, every Model,
and how to get in touch. Success: a visitor sees how the amps are built and
writes or calls. Nothing is sold through the site.

## Positioning

All-valve amplifiers inspired by Dumble, built one at a time: laser-cut,
anodised and screen-printed aluminium chassis, custom Heyboer transformers,
point-to-point wiring with silver-plated PTFE wire on eyelet boards, valves
picked by hand.

## Capabilities and Constraints

- A showcase: no cart, no checkout. Contact is by phone, WhatsApp, mail,
  socials and the form on Home's Contact (docs/adr/0005).
- Italian is the source language; English is written from it.
- Static pages on Cloudflare Workers free (docs/adr/0004).
- Domain words are in `CONTEXT.md`: Model, Model kind, Group, Contact,
  Message.
- Open: the YouTube channel's link, the audio-video page, and the "Clover-Amp"
  name on some photos (`docs/content.md`, Open points).

## Brand Commitments

- Name: SAE Audio Devices. Logo: `src/features/brand/constants/sae-logo.ts`.
- Palette and fonts: `src/shared/styles/theme.css`.
- Mood: a warm workshop, at night in the dark theme and on paper in the light
  one. Large words lead; the amplifier is the effect behind them.
- Voice: Sergio's own, plain and concrete (`docs/content.md`).

## Evidence on Hand

- Copy and specs: `docs/content.md`.
- Sergio's photos, including inside shots: `assets-sergio/` (on disk, not in
  git).
- No testimonials, prices, benchmarks or press. Do not invent any.

## Product Principles

- Show the real thing: never an invented, removed or altered part in a picture
  of an amplifier.
- Every fact on a page comes from Sergio.
- Motion serves reading: a page is complete without it.
- €0 to run.

## Accessibility & Inclusion

WCAG 2.2 AA, keyboard complete, usable with motion off.
