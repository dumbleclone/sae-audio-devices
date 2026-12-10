import type { SVGProps } from "react";
import { SAE_LOGO } from "@/features/brand/constants/sae-logo";
import { SITE } from "@/shared/constants/site";

/**
 * SAE's wordmark for a page, drawn in `currentColor`, so it follows the
 * theme. The same paths as the logo files and the generated images.
 */
export const SaeLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    aria-label={SITE.NAME}
    fill="currentColor"
    fillRule="evenodd"
    role="img"
    viewBox={`0 0 ${SAE_LOGO.VIEW_BOX.WIDTH} ${SAE_LOGO.VIEW_BOX.HEIGHT}`}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {SAE_LOGO.PATHS.map(({ d, transform }) => (
      <path d={d} key={d} transform={transform} />
    ))}
  </svg>
);
