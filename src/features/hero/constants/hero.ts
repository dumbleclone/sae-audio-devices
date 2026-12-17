import { PEERS } from "./peers";

/** How a layer is made: drawn by AI, or taken from the master photo. */
const OPERATION = { AI: "ai", CUTOUT: "cutout", MASK: "mask" } as const;

/**
 * The exploding amplifier: one photo (`MASTER`) split into parts. Every layer
 * is the whole master canvas with a transparent ground, so closed they stack
 * into the photo with no positioning.
 *
 * `SHAPE` is what a mask keeps, in fractions of the canvas. `BITS` are the
 * loose components thrown around the layers, deliberately unevenly: `u` and
 * `v` where each ends, in reaches from the amplifier's middle, `width` in
 * hundredths of the amplifier's width, `turn` in degrees, `lag` how late it
 * leaves, in hundredths of the scroll. A `front` one passes over the
 * amplifier; the others pass behind it.
 */
export const HERO = {
  /** The story's beats under the title, in order. */
  BEAT: {
    LIST: ["valves", "wiring", "stage"],
    /** The one the amplifier is fully open for, given the most scroll. */
    PEAK: "wiring",
  },
  /** How wide a loose component is shown. */
  BIT_SIZES: "(min-width: 64rem) 15vw, 25vw",
  BITS: [
    {
      front: true,
      lag: 6,
      stem: "hero-bit-handle",
      turn: -17,
      u: 0.14,
      v: -0.96,
      width: 40,
    },
    {
      front: true,
      lag: 0,
      stem: "hero-bit-transformers",
      turn: -31,
      u: -0.98,
      v: -0.42,
      width: 32,
    },
    {
      lag: 9,
      stem: "hero-bit-output-transformer",
      turn: 27,
      u: 0.86,
      v: -0.62,
      width: 22,
    },
    {
      front: true,
      lag: 3,
      stem: "hero-bit-power-valve-1",
      turn: -74,
      u: -0.68,
      v: 0.2,
      width: 14,
    },
    {
      front: true,
      lag: 12,
      stem: "hero-bit-power-valve-2",
      turn: 48,
      u: 0.76,
      v: 0.14,
      width: 12,
    },
    {
      front: true,
      lag: 10,
      stem: "hero-bit-preamp-valve-1",
      turn: 112,
      u: -0.48,
      v: -0.68,
      width: 9,
    },
    {
      lag: 1,
      stem: "hero-bit-preamp-valve-2",
      turn: -58,
      u: 0.44,
      v: -0.98,
      width: 5,
    },
    {
      front: true,
      lag: 5,
      stem: "hero-bit-preamp-valve-3",
      turn: 151,
      u: 0.6,
      v: 0.46,
      width: 10,
    },
    {
      front: true,
      lag: 2,
      stem: "hero-bit-choke",
      turn: -39,
      u: 0.56,
      v: 0.72,
      width: 20,
    },
    {
      front: true,
      lag: 13,
      stem: "hero-bit-capacitor-1",
      turn: 83,
      u: -0.92,
      v: 0.34,
      width: 13,
    },
    {
      lag: 4,
      stem: "hero-bit-capacitor-2",
      turn: -127,
      u: -0.58,
      v: 0.92,
      width: 5,
    },
    {
      front: true,
      lag: 11,
      stem: "hero-bit-capacitor-3",
      turn: 64,
      u: 0.24,
      v: 0.62,
      width: 9,
    },
    {
      lag: 7,
      stem: "hero-bit-capacitor-4",
      turn: -96,
      u: -1.2,
      v: -0.28,
      width: 5,
    },
    {
      front: true,
      lag: 8,
      stem: "hero-bit-potentiometer",
      turn: 47,
      u: -0.18,
      v: 0.92,
      width: 16,
    },
    {
      front: true,
      lag: 5,
      stem: "hero-bit-knob-1",
      turn: -162,
      u: -1.2,
      v: 0.62,
      width: 17,
    },
    {
      front: true,
      lag: 0,
      stem: "hero-bit-knob-2",
      turn: 96,
      u: 0.66,
      v: -0.36,
      width: 13,
    },
    { lag: 14, stem: "hero-bit-knob-3", turn: -52, u: 0.04, v: 0.86, width: 9 },
    {
      front: true,
      lag: 11,
      stem: "hero-bit-lamp",
      turn: 34,
      u: -1.02,
      v: -0.84,
      width: 13,
    },
    {
      front: true,
      lag: 1,
      stem: "hero-bit-switch-1",
      turn: -141,
      u: -0.72,
      v: 0.7,
      width: 10,
    },
    { lag: 8, stem: "hero-bit-switch-2", turn: 73, u: 1.06, v: 0.7, width: 5 },
    {
      front: true,
      lag: 13,
      stem: "hero-bit-jack-1",
      turn: 118,
      u: 0.72,
      v: -0.82,
      width: 11,
    },
    {
      lag: 6,
      stem: "hero-bit-jack-2",
      turn: -45,
      u: -0.82,
      v: -0.86,
      width: 6,
    },
    { lag: 3, stem: "hero-bit-screw-1", turn: 167, u: 1.0, v: -0.9, width: 3 },
    {
      front: true,
      lag: 10,
      stem: "hero-bit-screw-2",
      turn: -83,
      u: -0.36,
      v: 0.5,
      width: 11,
    },
    {
      front: true,
      lag: 2,
      stem: "hero-bit-corner",
      turn: -68,
      u: -1.22,
      v: 0.04,
      width: 13,
    },
  ],
  /** The media Group the photo and its layers are filed under. */
  GROUP: "ultraphonix",
  LAYER: {
    CABINET: {
      OPERATION: OPERATION.AI,
      STEM: "hero-cabinet",
    },
    GRILLE: {
      OPERATION: OPERATION.MASK,
      SHAPE: [
        { x: 0.045, y: 0.39 },
        { x: 0.955, y: 0.416 },
        { x: 0.955, y: 0.92 },
        { x: 0.045, y: 0.92 },
      ],
      STEM: "hero-grille",
    },
    HEAD: {
      OPERATION: OPERATION.CUTOUT,
      STEM: "hero-head",
    },
    PANEL: {
      OPERATION: OPERATION.MASK,
      SHAPE: [
        { x: 0.037, y: 0.205 },
        { x: 0.96, y: 0.205 },
        { x: 0.96, y: 0.418 },
        { x: 0.037, y: 0.393 },
      ],
      STEM: "hero-panel",
    },
    VALVES: {
      OPERATION: OPERATION.AI,
      STEM: "hero-valves",
    },
    WIRING: {
      OPERATION: OPERATION.AI,
      STEM: "hero-wiring",
    },
  },
  /** The front photo the parts rebuild, and the part of it that is the amp. */
  MASTER: {
    BOX: { height: 0.56, left: 0.02, top: 0.235, width: 0.975 },
    /** Everything above the amplifier's bottom edge, in fractions of `BOX`. */
    OUTLINE: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 0.968 },
      { x: 0.91, y: 0.989 },
      { x: 0.49, y: 0.976 },
      { x: 0, y: 0.958 },
    ],
    SOURCE: "ultraphonix-02.jpg",
    /** The master canvas, written beside the originals for the AI. */
    STEM: "hero-master",
  },
  OPERATION,
  PEERS,
  /** How wide a layer is shown. */
  SIZES: "(min-width: 64rem) 40vw, 80vw",
} as const;
