import "react";

/** Custom properties in a `style` prop: how a component hands values to CSS. */
declare module "react" {
  interface CSSProperties {
    [property: `--${string}`]: number | string | undefined;
  }
}
