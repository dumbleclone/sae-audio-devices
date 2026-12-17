// @module-tag integration
import { render } from "vitest-browser-react";
import { MEDIA } from "@/features/media/constants/media";
import { YouTubeVideo } from "../youtube-video";

const VIDEO_ID = "dQw4w9WgXcQ";
const DEMO = /Demo/;

vi.mock(
  "@/features/media/constants/media-manifest.json",
  async () => (await import("./manifest-stub")).MANIFEST_STUB
);

describe("YouTubeVideo", () => {
  it("shows the site's own poster and loads the nocookie player only on play", async () => {
    const screen = await render(
      <YouTubeVideo
        thumbnailKey={{ group: "a", imageKey: "x-abcdef12" }}
        title="Demo"
        videoId={VIDEO_ID}
      />
    );
    const button = screen.getByRole("button", { name: DEMO });
    await expect.element(button).toBeVisible();
    expect(document.querySelector("iframe")).toBeNull();
    const poster = document.querySelector("article");
    expect(poster && getComputedStyle(poster).backgroundImage).toContain(
      `${MEDIA.PUBLIC.URL}/a/x-abcdef12-960.avif`
    );

    await button.click();

    await expect
      .poll(() => document.querySelector("iframe")?.getAttribute("src"))
      .toContain(`https://www.youtube-nocookie.com/embed/${VIDEO_ID}`);
  });
});
