# The hero's hidden parts, drawn by AI

The front photo gives the head, the grille and the panel for real. The empty
cabinet, the valves and transformers, and the wiring cannot be seen from the
front: they are drawn by an image model, guided by Sergio's photos, and checked
against them.

## The model

The best image model that runs with no billing: Google AI Studio first, else
the Gemini app's free quota. Never enable billing.

Model used and date: Nano Banana 2 Lite (`gemini-3.1-flash-lite-image`) in
Google AI Studio, free, no API key, 2026-12-11.

## What to upload

All paths are under `assets-sergio/ultraphonix/`.

| Part | Image 1 | Image 2 | Save the result as |
|---|---|---|---|
| cabinet | `unpublished/hero-master.png` | none | `unpublished/ai-cabinet.png` |
| valves | `unpublished/hero-master.png` | `ultraphonix-06.jpg` | `unpublished/ai-valves.png` |
| wiring | `unpublished/hero-master.png` | `ultraphonix-08.jpg` | `unpublished/ai-wiring.png` |

## Prompts

First, once, with the master alone. Use the result only if the model returns
real separate parts:

> Unstack this image. Put each visual element on its own transparent layer, positioned exactly where it appears in the original.

Cabinet:

> Image 1 is a guitar amplifier head. Show only its empty black tolex cabinet with handle and corner protectors, the front opening empty and dark. Same camera, same size, same position, same lighting. Everything else is flat solid pure green (#00FF00), no shadow. Do not redraw or restyle anything.

Valves and transformers:

> Image 1 is the amplifier head, image 2 is the real chassis of this amplifier seen from its valve side. Draw only that chassis as it sits inside the head of image 1, seen from image 1's camera. Keep exactly the valves, transformers and screws of image 2, the same number, shapes and positions. Add nothing. Same canvas size as image 1, everything else flat pure green (#00FF00), no shadow.

Wiring:

> Image 1 is the amplifier head, image 2 is the real wiring of this amplifier. Draw only the wiring board and chassis of image 2 at the position and angle it has inside the head of image 1. Keep every component, wire and colour of image 2. Add nothing. Same canvas size as image 1, everything else flat pure green (#00FF00), no shadow.

## When a part passes

- Laid over the master with the other layers, nothing visibly doubles or
  drifts.
- Valves, transformers, controls and capacitors count the same as in the
  reference photo.
- No invented lettering.
- Iso approves it.

At most 5 attempts a part.

## What was made

- Cabinet, valves and wiring: the prompts above on a green ground. The first
  valves answer was a 3D render; asking for a real photograph fixed it.
- Loose components: two sheets of separate parts on the same green, cut into
  one file each.
- The AI parts are redraws: check them against the real amp.

Originals are `unpublished/ai-{cabinet,valves2,wiring,sheet,sheet2}.png`.

## Cutting and filing

The green is keyed out with ImageMagick
(`magick in.png -fuzz 27% -transparent '#1ee614' name-cut.png`). The script
below cuts each sheet into parts and fits the full layers into the master
canvas. Run it from `assets-sergio/ultraphonix/` with the `-cut.png` files
beside it, then `pnpm media:images`. The part numbers and boxes belong to these
sheets only.

```bash
set -euo pipefail
S=$(dirname "$0")
# one part of a sheet: <sheet> <component id> <bbox WxH+X+Y> <name>
part() {
  magick "$S/$1-cut.png" -alpha extract -threshold 50% -define connected-components:area-threshold=350 \
    -define connected-components:keep="$2" -define connected-components:mean-color=true -connected-components 8 \
    -morphology Dilate Disk:1 -threshold 50% "$S/mask.png"
  magick "$S/$1-cut.png" \( +clone -alpha extract "$S/mask.png" -compose multiply -composite \) \
    -compose CopyOpacity -composite -crop "$3" +repage -trim +repage "hero-bit-$4.png"
}
part sheet 3 442x400+728+164 transformers
part sheet 20 417x352+52+375 output-transformer
part sheet 21 135x154+634+378 choke
part sheet 28 107x191+402+543 capacitor-1
part sheet 29 67x153+582+566 capacitor-2
part sheet 31 71x150+714+584 capacitor-3
part sheet 30 94x159+835+579 capacitor-4
part sheet 32 116x133+991+593 potentiometer
part sheet 1 118x222+181+122 power-valve-1
part sheet 2 100x218+325+123 power-valve-2
part sheet 4 50x108+477+224 preamp-valve-1
part sheet 5 47x107+568+224 preamp-valve-2
part sheet 7 49x107+654+226 preamp-valve-3
part sheet2 1 741x135+230+116 handle
part sheet2 7 153x127+89+334 corner
part sheet2 4 132x128+332+331 knob-1
part sheet2 3 132x129+539+330 knob-2
part sheet2 5 133x128+743+331 knob-3
part sheet2 6 113x118+975+333 lamp
part sheet2 13 82x160+491+569 switch-1
part sheet2 14 83x160+674+569 switch-2
part sheet2 10 86x77+142+550 jack-1
part sheet2 17 89x80+289+664 jack-2
part sheet2 11 35x85+1024+552 screw-1
part sheet2 19 89x33+887+678 screw-2
# a full layer, fitted into the box its stand-in (or the head) fills on the master canvas
fit() {
  box=$(magick "$1" -format '%@' info:)
  wh=${box%%+*}
  magick "$S/$2-cut.png" \( +clone -alpha extract -threshold 50% -define connected-components:keep-top=1 \
    -define connected-components:mean-color=true -connected-components 8 -morphology Dilate Disk:1 \) \
    \( -clone 0 -alpha extract -clone 1 -compose multiply -composite \) -delete 1 -compose CopyOpacity -composite \
    -trim +repage -resize "$wh!" "$S/fit.png"
  magick -size 2496x1080 xc:none "$S/fit.png" -geometry "+${box#*+}" -compose over -composite "PNG32:hero-$3.png"
  echo "$3 $box"
}
fit hero-head.png cabinet cabinet
fit unpublished/standin-valves.png valves2 valves
fit unpublished/standin-wiring.png wiring wiring
```

`assets-sergio/` is not in git, and an AI part cannot be drawn again the same:
back up `hero-*.png` and `unpublished/`.

`hero-head.png` had its bottom edge rebuilt: the cut lost tolex where the amp
stood on a cabinet in the photo, so the strip between the corner protectors was
filled out to a straight line with grain from just above. The cut as it came is
`unpublished/hero-head-bitten.png`.

`../blue-deluxe/blue-deluxe-01-cutout.png` was masked by hand (pedals behind
it): cutting it again brings them back.
