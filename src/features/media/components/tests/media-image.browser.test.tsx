// @module-tag integration
import { render } from "vitest-browser-react";
import { MEDIA } from "@/features/media/constants/media";
import { MediaImage } from "../media-image";

vi.mock(
  "@/features/media/constants/media-manifest.json",
  async () => (await import("./manifest-stub")).MANIFEST_STUB
);

describe("MediaImage", () => {
  it("renders the manifest's size and only the widths that exist", async () => {
    const screen = await render(
      <MediaImage alt="Front" group="a" sizes="100vw" stem="x" />
    );
    const img = screen.getByRole("img", { name: "Front" });
    await expect.element(img).toHaveAttribute("width", "1200");
    await expect.element(img).toHaveAttribute("loading", "lazy");
    const srcset = img.element().getAttribute("srcset") ?? "";
    expect(srcset).toContain(`${MEDIA.PUBLIC.URL}/a/x-abcdef12-1200.avif`);
    expect(srcset).not.toContain("-1440.avif");
  });

  it("fetches the page's lcp image first and never lazily", async () => {
    const screen = await render(
      <MediaImage alt="Hero" group="a" lcp sizes="100vw" stem="x" />
    );
    const img = screen.getByRole("img", { name: "Hero" });
    await expect.element(img).toHaveAttribute("fetchpriority", "high");
    await expect.element(img).not.toHaveAttribute("loading", "lazy");
  });

  it("shows no blur behind a cut-out, which would fill its clear ground", async () => {
    const screen = await render(
      <MediaImage alt="Cut" cutout group="a" sizes="100vw" stem="x" />
    );
    const img = screen.getByRole("img", { name: "Cut" });
    await expect.element(img).toBeInTheDocument();
    expect((img.element() as HTMLImageElement).style.backgroundImage).toBe("");
  });

  it("fails loudly on a photo the manifest lacks", async () => {
    await expect(
      render(<MediaImage alt="x" group="a" sizes="100vw" stem="missing" />)
    ).rejects.toThrow();
  });
});
