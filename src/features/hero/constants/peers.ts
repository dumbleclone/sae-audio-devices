/**
 * Other SAE gear huddled behind the closed amplifier, each overlapping a
 * neighbour so nothing floats, gone once it opens. Back to front. `dx` and `dy` are the middle of the
 * picture from the amplifier's middle and `width` how wide it is, all in
 * hundredths of the amplifier's width; `turn` is in degrees.
 */
export const PEERS = [
  {
    cutout: true,
    dx: 23,
    dy: -45,
    group: "overdrive-special",
    stem: "overdrive-special-45",
    turn: 5,
    width: 38,
  },
  {
    cutout: true,
    dx: -24,
    dy: -42,
    group: "rocker",
    stem: "rocker-02",
    turn: -5,
    width: 40,
  },
  {
    cutout: true,
    dx: -1,
    dy: -46,
    group: "blue-deluxe",
    stem: "blue-deluxe-01",
    turn: -2,
    width: 30,
  },
  {
    cutout: true,
    dx: -23,
    dy: -27,
    group: "overdrive-special",
    stem: "overdrive-special-41",
    turn: -6,
    width: 54,
  },
  {
    cutout: true,
    dx: 23,
    dy: -25,
    group: "steel-string-singer",
    stem: "steel-string-singer-06",
    turn: 6,
    width: 52,
  },
] as const;
