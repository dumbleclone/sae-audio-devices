# Site content

What Sergio sent for the site's pages, from `assets-sergio/testi (2).docx`
(the originals stay out of git). The menu and the drop-downs are described
in `docs/brief.md`. The Italian copy below is the source text, kept as he
wrote it; it is edited into the translation files when each page is built,
and the English copy is written from it.

## Facts

- **Who:** SAE Audio Devices, a small workshop near Bergamo, Italy, founded
  by Sergio Assolari in 2008.
- **What:** hand-built, all-valve guitar amplifiers inspired by the sound of
  Dumble amplifiers, speaker cabinets, and lab services (repairs, mods,
  power scaler, pedals).
- **Domain:** `sae-audio.it`, Sergio's since 2021, registered at Dynadot (at
  Tophost until 2026-12-17), its DNS on Cloudflare. How it is served:
  `docs/guides/deployment.md`, The domain.
- **Contact:**
  - phone: +39 328 9231104, also WhatsApp;
  - mail: `info@sae-audio.it`, forwarded to Sergio's own mailbox by
    Cloudflare Email Routing (`docs/brief.md`);
  - socials: Facebook, Instagram, YouTube (no YouTube link yet);
  - on the site: a part of Home, no page of its own. It opens with the line
    «Con passione e impegno… amplificatori BOUTIQUE di altissima qualità», cut
    from the Home text below (Iso, 2026-12-11), then Sergio's phone number (a
    `tel:` link) and mail, then the form.
- **Contact form:** the document lists one (name, email, subject). It is
  built and mails Sergio through Cloudflare (`docs/adr/0005`).

## Menu

The sections, in order: Home, Lab services, Amplifiers (drop-down of the
amplifier Models), Cabinets (drop-down: 1x12", 2x12"), Audio-video, Contacts.

## Home

> SAE-AUDIO DEVICES e' una piccola realta' alle porte di Bergamo che opera nel
> settore dell'amplificazione audio professionale per STRUMENTI MUSICALI.
> Laboratorio fondato da Sergio Assolari nel 2008, specializzato nella
> realizzazione di amplificatori ed elettroniche interamente valvolari
> inspirati alle sonorita' dei mitici Dumble Amplifiers.
> Con passione e impegno, facendo tesoro dell'esperienza acquisita negli anni,
> Sergio realizza amplificatori BOUTIQUE di altissima qualita', con materiali
> pensati per ottenere il massimo.
> Alcuni punti di forza sono: chassis in alluminio tagliato laser, anodizzato e
> serigrafato, trasformatori Custom by HEYBOER TRANSFORMERS crafted in
> Michigan, USA, cablaggio point-to-point con fili PTFE argentati, board in
> bachelite con occhielli (NO turret board), valvole selezionate
> personalmente da noi, condensatori polyestere/polypropylene 6PS e resistori
> metal film/carbon film, scelti e differenziati in base all'utilizzo.
> Inoltre, una cura particolare nella produzione degli amp cabinet e degli
> speaker cabinet fa si' che il prodotto finale sia anche molto bello da
> vedere.
> Estremamente dinamici e con armoniche avvolgenti, fanno di questi
> amplificatori un prodotto professionale per il chitarrista professionista e
> amatoriale, per l'utilizzo LIVE ed in STUDIO.

## Lab services (Servizi del Lab)

- Hand-made valve amplifiers, specialised in DUMBLE OVERDRIVE SPECIAL models,
  and custom models to the customer's specification.
- Repairs, mods, servicing and restoration of guitar and bass amplifiers.
- Fitting the SAE-Audio POWER SCALER power reducer to valve amplifiers.
- Speaker cabinets.
- Hand-made OVERDRIVE-BOOST CUSTOM guitar pedals.
- Pick-up replacement, wiring and mods.
- Valve and transistor matching, BIAS adjustment.
- Speaker reconing.

## Amplifiers

Valve amplifiers, as a head or a combo. Every Model below has a photo folder
(its Group) except where noted.

| Model | Group | Specs |
|---|---|---|
| Overdrive Special (High Plate, Low Plate, Bluesmaster versions) | `overdrive-special`, `bluesmaster` | 18/36 W 4x 6V6; 45-85 W 2/4x 6L6GC or EL34; output 4-8-16 ohm; 230 Vac (115 Vac optional) |
| Steel String Singer | `steel-string-singer` | 85 W 4x 6L6GC or 130 W 4x 6550; reverb; HI and LO filter; FET volume optional; output 4-8-16 ohm; 230 Vac (115 Vac optional) |
| Blue Deluxe | `blue-deluxe` | Fender 5E3 modded; 15 W 2x 6V6; output 8 ohm; 230 Vac (115 Vac optional) |
| Ultraphonix | `ultraphonix` | Fender Bandmaster modded; 45 W 2x 6L6GC or 2x EL34; reverb; channels bridged; output 4-8-16 ohm |
| Rocker | `rocker` | Trainwreck circuits; 30 W or 18 W, 2x EL34 / 6V6; output 4-8-16 ohm; 230 Vac (115 Vac optional) |
| Dumblelator I / II | `dumblelator` | 1U rack effects-loop interface: connects a pedal chain to the amp's send/return without losing signal quality. I: send, return, bright. II: send, return, recover, bright; stereo output optional |

## Cabinets

> Assemblo personalmente la struttura e i baffle dei cabinet audio utilizzando
> come legno multistrato di betulla dello spessore di 15 mm o 18 mm. Le
> dimensioni e la volumetria dei cabinet sono su specifiche DUMBLE e gli
> speaker utilizzati sono principalmente i Celestion G12-65. Le casse 1x12" o
> 2x12" possono essere di 2 tipologie: closed, semi open-back (con ovale sul
> retro). Possibili realizzazioni di cabinet CUSTOM WORK su richiesta.

| Model | Group |
|---|---|
| 1x12" | `cabinet-1x12` |
| 2x12" | `cabinet-2x12` |

## Audio-video

Videos and audio samples of some Models. Videos go on YouTube; audio files are
stored with the site (`pnpm media:audio`) with no player yet.

## Open points

- The contact address on the site is `info@sae-audio.it`: it needs the domain
  and Cloudflare Email Routing before it receives mail.
- The YouTube channel's link: the footer adds it once Sergio sends it.
- The contact form is built and waits only for the domain
  (`docs/adr/0005`).
- Sergio approves the privacy page's text (`Privacy.*` in the translations).
- Audio-video: the page waits for the files and a YouTube link.
- Ask Sergio about "Clover-Amp", printed on the Dumblelator the site shows
  (`dumblelator-04`).
- A photo of one Overdrive Special's head taken apart would allow a second
  exploding amplifier.
- The hero's empty cabinet and its AI-drawn internals are not made yet
  (`docs/design/ai-prompts.md`).

## Decided

- The phone number is also Sergio's WhatsApp (2026-12-10).
- The Model is called Rocker (2026-12-10).
- Sergio's photo folders are renamed to their Group, `<group>/<group>-NN`, in date order; loose photos sit in `misc/`. `assets-sergio/rename-map.json` keeps the old names (2026-12-10).

- The Lab cards' short titles (`Lab.titles`) are not Sergio's words: he is to approve them.
