import { SAE_LOGO } from "@/features/brand/constants/sae-logo";
import { METADATA } from "@/features/metadata/constants/metadata";
import type {
  LogoLayout,
  LogoScheme,
} from "@/features/metadata/constants/metadata-schema";
import { SITE } from "@/shared/constants/site";

const { LAYOUT, SCHEME } = SAE_LOGO;

/** Swaps the dark logo for the light one when the viewer's theme is light. */
const LIGHT_STYLE = `<style>@media (prefers-color-scheme: light){.sae-ground{fill:${SCHEME.light.ground}}.sae-letter{fill:${SCHEME.light.letter}}}</style>`;

/** The wordmark's paths for a layout: all of them, or the "SAE" letters. */
const pathsFor = (layout: LogoLayout) =>
  SAE_LOGO.PATHS.filter(
    ({ word }) => layout === METADATA.LOGO.LAYOUT.HORIZONTAL || word === "sae"
  )
    .map(({ d, transform }) =>
      transform
        ? `<path d="${d}" transform="${transform}"/>`
        : `<path d="${d}"/>`
    )
    .join("");

/**
 * allonfire's `aofLogoSvg` for SAE: the wordmark on its ground, in a layout
 * and a scheme. `auto` draws the dark scheme and switches to the light one
 * with the viewer's theme (a favicon, an `<img>` on a page).
 */
export const saeLogoSvg = ({
  layout,
  scheme,
}: {
  layout: LogoLayout;
  scheme: LogoScheme;
}) => {
  const auto = scheme === METADATA.LOGO.SCHEME.AUTO;
  const { ground, letter } = SCHEME[auto ? METADATA.LOGO.SCHEME.DARK : scheme];
  const { HEIGHT, MARK, RADIUS, WIDTH } = LAYOUT[layout];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"><title>${SITE.NAME}</title>${auto ? LIGHT_STYLE : ""}<rect class="sae-ground" width="${WIDTH}" height="${HEIGHT}" rx="${RADIUS}" fill="${ground}"/><g class="sae-letter" fill="${letter}" fill-rule="evenodd" transform="translate(${MARK.LEFT} ${MARK.TOP}) scale(${MARK.SCALE})">${pathsFor(layout)}</g></svg>`;
};
