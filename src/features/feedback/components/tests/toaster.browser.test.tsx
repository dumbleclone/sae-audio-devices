// @module-tag integration
import { NextIntlClientProvider } from "next-intl";
import { toast } from "sonner";
import { render } from "vitest-browser-react";
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { Toaster } from "../toaster";
import { toastWith } from "./toast-with";

/** What the CSS token `name` resolves to as a colour, read through a probe. */
const tokenColor = (name: `--${string}`) => {
  const probe = document.createElement("div");
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
};

/** The fill of the toast holding `text`, once Sonner draws it. */
const fillOf = (text: string) => {
  const found = toastWith(text);
  return found && getComputedStyle(found).backgroundColor;
};

describe("Toaster", () => {
  beforeEach(async () => {
    await render(
      <NextIntlClientProvider locale="it" messages={IT}>
        <Toaster />
      </NextIntlClientProvider>
    );
  });

  afterEach(() => toast.dismiss());

  it("fills an error with the toast red", async () => {
    toast.error("failed");
    await expect.poll(() => fillOf("failed")).toBe(tokenColor("--toast-error"));
  });

  it("gives the close button a 44px touch target", async () => {
    toast.error("failed");
    // Its hit area is its `::after`, so the drawn button stays small.
    await expect
      .poll(() => {
        const button = toastWith("failed")?.querySelector("button");
        if (!button) {
          return;
        }
        const { height, width } = getComputedStyle(button, "::after");
        return [width, height];
      })
      .toEqual(["44px", "44px"]);
  });

  it("fills a success with the toast green", async () => {
    toast.success("sent");
    await expect.poll(() => fillOf("sent")).toBe(tokenColor("--toast-success"));
  });
});
