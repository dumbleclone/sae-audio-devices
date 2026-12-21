// Relative: the e2e specs import this, and Node resolves no `@/` alias there.
import { ROUTE } from "../../i18n/constants/route";
import { CARD_PHOTOS } from "./card-photos";
import { SERVICE_PHOTOS } from "./service-photos";

/** Whether a Model is an amplifier, a cabinet or an accessory (CONTEXT.md). */
const KIND = {
  ACCESSORY: "accessory",
  AMPLIFIER: "amplifier",
  CABINET: "cabinet",
} as const;

/**
 * The site's sections, each a menu, an index page and its Models' pages. `ID`
 * is also the key of its title under `Nav`, and `ALL` the key there of the
 * label of its index page's link.
 */
const SECTION = {
  AMPLIFIERS: {
    ALL: "allAmplifiers",
    ID: "amplifiers",
    ROUTE: ROUTE.AMPLIFIERS,
  },
  CABINETS: { ALL: "allCabinets", ID: "cabinets", ROUTE: ROUTE.CABINETS },
} as const;

/** The rows a Model's spec table can have. */
const SPEC = {
  CHASSIS: "chassis",
  MAINS: "mains",
  MAINS_OPTION: "mainsOption",
  OUTPUT: "output",
  POWER: "power",
  SPEAKERS: "speakers",
  VERSIONS: "versions",
  WOOD: "wood",
} as const;

/** What a gallery photo shows, for its alt text. */
const VIEW = {
  CONTROLS: "controls",
  CORNER: "corner",
  FRONT: "front",
  JACK: "jack",
  REAR: "rear",
  STACK: "stack",
  VALVES: "valves",
  WIRING: "wiring",
} as const;

/** 230 Vac mains with 115 Vac to order, as most amplifiers are built. */
const MAINS = {
  [SPEC.MAINS]: "230 Vac",
  [SPEC.MAINS_OPTION]: "115 Vac",
} as const;

/** The speaker taps most amplifiers have. */
const TAPS = "4-8-16 ohm";

/**
 * What SAE makes and does: language-neutral facts, the words are in the
 * translations (docs/content.md).
 */
export const CATALOG = {
  CARD_PHOTOS,
  KIND,
  /**
   * Every Model by its slug, which is also its media Group. `specs` holds
   * numbers, units and valve names only.
   */
  MODEL: {
    "blue-deluxe": {
      front: { cutout: true, group: "blue-deluxe", stem: "blue-deluxe-01" },
      gallery: [
        { group: "blue-deluxe", stem: "blue-deluxe-03", view: VIEW.FRONT },
        { group: "blue-deluxe", stem: "blue-deluxe-02", view: VIEW.REAR },
      ],
      kind: KIND.AMPLIFIER,
      name: "Blue Deluxe",
      specs: { ...MAINS, [SPEC.OUTPUT]: "8 ohm", [SPEC.POWER]: "15 W, 2x 6V6" },
    },
    "cabinet-1x12": {
      front: { cutout: true, group: "cabinet-1x12", stem: "cabinet-1x12-04" },
      gallery: [
        { group: "cabinet-1x12", stem: "cabinet-1x12-06", view: VIEW.FRONT },
        { group: "cabinet-1x12", stem: "cabinet-1x12-07", view: VIEW.REAR },
        { group: "cabinet-1x12", stem: "cabinet-1x12-05", view: VIEW.REAR },
        { group: "cabinet-1x12", stem: "cabinet-1x12-11", view: VIEW.REAR },
        { group: "cabinet-1x12", stem: "cabinet-1x12-03", view: VIEW.CORNER },
        { group: "cabinet-1x12", stem: "cabinet-1x12-01", view: VIEW.JACK },
      ],
      kind: KIND.CABINET,
      name: 'Cabinet 1x12"',
      specs: {
        [SPEC.SPEAKERS]: "1x Celestion G12-65",
        [SPEC.WOOD]: "15 / 18 mm",
      },
    },
    "cabinet-2x12": {
      front: { cutout: true, group: "cabinet-2x12", stem: "cabinet-2x12-02" },
      gallery: [
        { group: "cabinet-2x12", stem: "cabinet-2x12-01", view: VIEW.FRONT },
        { group: "cabinet-2x12", stem: "cabinet-2x12-16", view: VIEW.FRONT },
        { group: "cabinet-2x12", stem: "cabinet-2x12-08", view: VIEW.FRONT },
        { group: "cabinet-2x12", stem: "cabinet-2x12-06", view: VIEW.REAR },
        { group: "cabinet-2x12", stem: "cabinet-2x12-18", view: VIEW.REAR },
        { group: "cabinet-2x12", stem: "cabinet-2x12-05", view: VIEW.REAR },
      ],
      kind: KIND.CABINET,
      name: 'Cabinet 2x12"',
      specs: {
        [SPEC.SPEAKERS]: "2x Celestion G12-65",
        [SPEC.WOOD]: "15 / 18 mm",
      },
    },
    dumblelator: {
      front: { cutout: true, group: "dumblelator", stem: "dumblelator-04" },
      gallery: [
        { group: "dumblelator", stem: "dumblelator-01", view: VIEW.WIRING },
        { group: "dumblelator", stem: "dumblelator-03", view: VIEW.WIRING },
      ],
      kind: KIND.ACCESSORY,
      name: "Dumblelator",
      specs: { [SPEC.CHASSIS]: "1U rack", [SPEC.VERSIONS]: "I, II" },
    },
    "overdrive-special": {
      front: {
        cutout: true,
        group: "overdrive-special",
        stem: "overdrive-special-41",
      },
      gallery: [
        {
          group: "overdrive-special",
          stem: "overdrive-special-20",
          view: VIEW.FRONT,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-46",
          view: VIEW.STACK,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-42",
          view: VIEW.REAR,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-21",
          view: VIEW.CONTROLS,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-25",
          view: VIEW.FRONT,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-45",
          view: VIEW.FRONT,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-44",
          view: VIEW.REAR,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-30",
          view: VIEW.VALVES,
        },
        {
          group: "overdrive-special",
          stem: "overdrive-special-28",
          view: VIEW.WIRING,
        },
        { group: "bluesmaster", stem: "bluesmaster-04", view: VIEW.WIRING },
      ],
      kind: KIND.AMPLIFIER,
      name: "Overdrive Special",
      specs: {
        ...MAINS,
        [SPEC.OUTPUT]: TAPS,
        [SPEC.POWER]: "18/36 W, 4x 6V6 · 45-85 W, 2/4x 6L6GC / EL34",
        [SPEC.VERSIONS]: "High Plate, Low Plate, Bluesmaster",
      },
    },
    rocker: {
      front: { cutout: true, group: "rocker", stem: "rocker-02" },
      gallery: [{ group: "rocker", stem: "rocker-01", view: VIEW.FRONT }],
      kind: KIND.AMPLIFIER,
      name: "Rocker",
      specs: {
        ...MAINS,
        [SPEC.OUTPUT]: TAPS,
        [SPEC.POWER]: "30 / 18 W, 2x EL34 / 6V6",
      },
    },
    "steel-string-singer": {
      front: {
        cutout: true,
        group: "steel-string-singer",
        stem: "steel-string-singer-06",
      },
      gallery: [
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-13",
          view: VIEW.FRONT,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-14",
          view: VIEW.STACK,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-15",
          view: VIEW.REAR,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-05",
          view: VIEW.STACK,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-03",
          view: VIEW.REAR,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-04",
          view: VIEW.VALVES,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-02",
          view: VIEW.WIRING,
        },
        {
          group: "steel-string-singer",
          stem: "steel-string-singer-07",
          view: VIEW.WIRING,
        },
      ],
      kind: KIND.AMPLIFIER,
      name: "Steel String Singer",
      specs: {
        ...MAINS,
        [SPEC.OUTPUT]: TAPS,
        [SPEC.POWER]: "85 W, 4x 6L6GC · 130 W, 4x 6550",
      },
    },
    ultraphonix: {
      front: { group: "ultraphonix", stem: "hero-head" },
      gallery: [
        { group: "ultraphonix", stem: "ultraphonix-02", view: VIEW.FRONT },
        { group: "ultraphonix", stem: "ultraphonix-04", view: VIEW.STACK },
        { group: "ultraphonix", stem: "ultraphonix-05", view: VIEW.CONTROLS },
        { group: "ultraphonix", stem: "ultraphonix-03", view: VIEW.CONTROLS },
        { group: "ultraphonix", stem: "ultraphonix-06", view: VIEW.VALVES },
        { group: "ultraphonix", stem: "ultraphonix-08", view: VIEW.WIRING },
      ],
      kind: KIND.AMPLIFIER,
      name: "Ultraphonix",
      specs: { [SPEC.OUTPUT]: TAPS, [SPEC.POWER]: "45 W, 2x 6L6GC / 2x EL34" },
    },
  },
  SECTION,
  /** The section each Model kind is listed in. */
  SECTION_OF: {
    [KIND.ACCESSORY]: SECTION.AMPLIFIERS,
    [KIND.AMPLIFIER]: SECTION.AMPLIFIERS,
    [KIND.CABINET]: SECTION.CABINETS,
  },
  SERVICE_PHOTOS,
  /** The lab's services, in the order the Lab page lists them. */
  SERVICES: [
    "build",
    "repair",
    "powerScaler",
    "cabinets",
    "pedals",
    "pickups",
    "bias",
    "recone",
  ],
  /** How wide a Model's photo is shown in a grid of them. */
  SIZES: "(min-width: 64rem) 30vw, (min-width: 40rem) 45vw, 90vw",
  /** Every Model, in the order menus and pages list them. */
  SLUG: [
    "overdrive-special",
    "steel-string-singer",
    "blue-deluxe",
    "ultraphonix",
    "rocker",
    "dumblelator",
    "cabinet-1x12",
    "cabinet-2x12",
  ],
  SPEC,
  VIEW,
} as const;
