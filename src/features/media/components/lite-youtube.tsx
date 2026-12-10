"use client";

import LiteYouTubeEmbed, {
  type LiteYouTubeProps,
} from "react-lite-youtube-embed";

/**
 * react-lite-youtube-embed ships no "use client" directive, and its player
 * uses hooks: this is the client boundary a server page renders it through.
 */
export const LiteYouTube = (props: LiteYouTubeProps) => (
  <LiteYouTubeEmbed {...props} />
);
