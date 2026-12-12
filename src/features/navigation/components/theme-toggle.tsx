"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { cva } from "class-variance-authority";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { type ComponentProps, useCallback } from "react";
import { METADATA } from "@/features/metadata/constants/metadata";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/utils/cn";

const { DARK, LIGHT } = METADATA.COLOR_SCHEME;

// Each icon shows only in the theme it switches away from, by the `.dark`
// class on <html>, so the server render needs no theme.
const icon = cva(
  "motion-safe:zoom-in-50 motion-safe:spin-in-90 size-5 motion-safe:animate-in motion-safe:duration-300",
  {
    variants: {
      showIn: {
        dark: "hidden dark:block",
        light: "dark:hidden",
      },
    },
  }
);

/**
 * allonfire's AOFThemeToggle: one press flips between light and dark. An icon
 * button whose tooltip names the theme it switches to.
 */
export const ThemeToggle = ({
  className,
}: Pick<ComponentProps<typeof Button>, "className">) => {
  const t = useTranslations("Nav.theme");
  const { resolvedTheme, setTheme } = useTheme();
  const flip = useCallback(
    () => setTheme(resolvedTheme === DARK ? LIGHT : DARK),
    [resolvedTheme, setTheme]
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-label={t("label")}
            className={cn(
              "size-10 md:pointer-coarse:size-11 md:size-9",
              className
            )}
            onClick={flip}
            size="icon"
            variant="outline"
          />
        }
      >
        <IconMoon aria-hidden="true" className={icon({ showIn: "light" })} />
        <IconSun aria-hidden="true" className={icon({ showIn: "dark" })} />
      </TooltipTrigger>
      {/* CSS picks the words too, for the same reason as the icon. */}
      <TooltipContent>
        <span className="dark:hidden">{t("dark")}</span>
        <span className="hidden dark:inline">{t("light")}</span>
      </TooltipContent>
    </Tooltip>
  );
};
