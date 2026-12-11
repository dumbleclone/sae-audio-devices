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
      <MediaImage alt="Front" group="a" imageKey="x-abcdef12" sizes="100vw" />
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
      <MediaImage
        alt="Hero"
        group="a"
        imageKey="x-abcdef12"
        lcp
        sizes="100vw"
      />
    );
    const img = screen.getByRole("img", { name: "Hero" });
    await expect.element(img).toHaveAttribute("fetchpriority", "high");
    await expect.element(img).not.toHaveAttribute("loading", "lazy");
  });

  it("fails loudly on a key the manifest lacks", async () => {
    await expect(
      render(<MediaImage alt="x" group="a" imageKey="missing" sizes="100vw" />)
    ).rejects.toThrow();
  });
});
