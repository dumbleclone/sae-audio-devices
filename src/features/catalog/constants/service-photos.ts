/** Each Lab service's photos, the front one first, by media Group and stem. */
export const SERVICE_PHOTOS = {
  bias: [
    { group: "lab", stem: "lab-bias-01" },
    { group: "lab", stem: "lab-bias-02" },
  ],
  build: [
    { group: "overdrive-special", stem: "overdrive-special-28" },
    { group: "steel-string-singer", stem: "steel-string-singer-01" },
  ],
  cabinets: [
    { group: "cabinet-1x12", stem: "cabinet-1x12-06" },
    { group: "cabinet-2x12", stem: "cabinet-2x12-05" },
    { group: "cabinet-2x12", stem: "cabinet-2x12-06" },
  ],
  pedals: [{ group: "lab", stem: "lab-pedals-01" }],
  pickups: [{ group: "lab", stem: "lab-pickups-01" }],
  powerScaler: [{ group: "lab", stem: "lab-power-scaler-01" }],
  recone: [
    { group: "lab", stem: "lab-recone-01" },
    { group: "lab", stem: "lab-recone-02" },
  ],
  repair: [
    { group: "lab", stem: "lab-repair-01" },
    { group: "lab", stem: "lab-repair-02" },
  ],
} as const;
