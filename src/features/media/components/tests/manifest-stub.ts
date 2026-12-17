/** A media manifest with one group, `a`, holding one 1200px image, `x-abcdef12`. */
export const MANIFEST_STUB = {
  default: {
    groups: {
      a: {
        audio: {},
        images: {
          "x-abcdef12": {
            blurDataUrl: "data:image/webp;base64,AAAA",
            height: 800,
            maxWidth: 1200,
            width: 1200,
            widths: [480, 960, 1200],
          },
        },
      },
    },
  },
};
