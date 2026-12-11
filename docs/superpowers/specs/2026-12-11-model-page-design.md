# Model page redesign

## Intent

The Model page looks like the rest of the site, and its photos can be opened.

## Decisions

- No WhatsApp button on the page; the footer and header keep the contacts.
- Under the name only the summary, so no fact is said twice.
- Specs are a card with an icon tile, a watermark and one row per fact. A
  Model with one feature has it as a row there; with two or more, the features
  get their own card beside it.
- The main photo no longer sticks, so it never lies over the gallery.
- The gallery is Laura's masonry (grid rows by each photo's ratio) and opens
  in `yet-another-react-lightbox` with `focus-trap`, as Laura's preview does,
  without heart, download or share.
- Long strings are cut: the name at three lines, everything else at five.

## Approaches

- **Two cards below the photo and name** (chosen).
- Cards beside a sticky photo: long cards push the photo out of view anyway.
- One tile per spec: uneven for a cabinet with two specs.

## Non-goals

No change to the catalog's data, the cards elsewhere or the index pages.
