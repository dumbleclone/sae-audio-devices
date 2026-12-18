import { expect, type Page, test } from "@playwright/test";
import { inSequence } from "../scripts/media/utils/in-sequence";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

/** Far longer than any label: words that wrap, and one that cannot. */
const LONG = {
  "one endless word": "SteelStringSinger".repeat(30),
  "very many words": "85 W, 4x 6L6GC · 130 W, 4x 6550 ".repeat(40),
};

/** The most lines any label in a card may run to. */
const MOST_LINES = 8;

/**
 * Writes `text` over every label inside the page's cards, and names those
 * left unclamped, taller than their clamp, or wider than their card.
 */
const flood = (page: Page, text: string) =>
  page.evaluate(
    ({ most, words }) => {
      const labels = [...document.querySelectorAll("main article *")].filter(
        (element) =>
          [...element.childNodes].some(
            (node) => node.nodeType === 3 && node.textContent?.trim()
          )
      ) as HTMLElement[];
      for (const label of labels) {
        for (const node of label.childNodes) {
          if (node.nodeType === 3 && node.textContent?.trim()) {
            node.textContent = words;
          }
        }
      }
      return labels.flatMap((label) => {
        const card = label.closest("article") as HTMLElement;
        const style = getComputedStyle(label);
        const clamp = Number(style.webkitLineClamp);
        const lines = label.clientHeight / Number.parseFloat(style.lineHeight);
        const spills = label.offsetWidth > card.clientWidth;
        const fine = clamp > 0 && clamp <= most && lines <= clamp + 0.5;
        return fine && !spills
          ? []
          : [
              `${label.tagName} ${label.className.slice(0, 30)} clamp=${clamp} lines=${lines.toFixed(1)} w=${label.offsetWidth}/${card.clientWidth}`,
            ];
      });
    },
    { most: MOST_LINES, words: text }
  );

for (const size of [E2E.VIEWPORT.DESKTOP, E2E.VIEWPORT.NARROW]) {
  for (const [kind, text] of Object.entries(LONG)) {
    for (const path of [ROUTE.HOME.PATH, ROUTE.LAB.PATH] as const) {
      test(`${path} at ${size.WIDTH}px keeps every card label in bounds with ${kind}`, async ({
        page,
      }) => {
        await page.setViewportSize({ height: size.HEIGHT, width: size.WIDTH });
        await page.goto(address(path, "it"));
        await page.waitForLoadState("networkidle");
        // Where nothing hovers, a card's facts wait behind its plus.
        const closed = page.locator("main article button:visible");
        await inSequence(
          Array.from({ length: await closed.count() }, (_, at) => at),
          (at) => closed.nth(at).click()
        );
        expect(await flood(page, text)).toEqual([]);
      });
    }
  }
}

for (const size of [E2E.VIEWPORT.DESKTOP, E2E.VIEWPORT.PHONE]) {
  test(`at ${size.WIDTH}px a Model card leans a little, its cut-outs past the edge`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: size.HEIGHT, width: size.WIDTH });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(address(ROUTE.HOME.PATH, "it"));
    const cards = page
      .getByRole("region", { name: IT.Nav.amplifiers })
      .getByRole("article");
    const seen = await cards.evaluateAll((all) =>
      all.map((card) => {
        const photos = [...card.querySelectorAll("img")];
        // Where the card would stand if it did not lean.
        const { offsetTop, offsetLeft } = card as HTMLElement;
        return {
          // Every one a cut-out: no room, no wall.
          cut: photos.every(
            ({ src }) => src.includes("-cutout-") || src.includes("hero-head-")
          ),
          lean: getComputedStyle(card).rotate,
          out: photos.some((photo) => {
            const box = photo.getBoundingClientRect();
            const frame = card.getBoundingClientRect();
            return box.top < frame.top || box.left < frame.left;
          }),
          photos: photos.length,
          placed: offsetTop + offsetLeft > 0,
        };
      })
    );
    // Two where there is a second side to show; the Dumblelator has none.
    const two = seen.slice(0, -1);
    expect(seen.map(({ photos }) => photos)).toEqual([...two.map(() => 2), 1]);
    expect(seen.map(({ cut }) => cut)).toEqual(seen.map(() => true));
    expect(two.map(({ out }) => out)).toEqual(two.map(() => true));
    // Half the Lab cards' lean, one way and then the other.
    expect(seen.slice(0, 2).map(({ lean }) => lean)).toEqual([
      "-0.5deg",
      "0.5deg",
    ]);
    // Nothing pushes the page sideways.
    const wider = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(wider).toBeLessThanOrEqual(0);
  });
}

/**
 * Across every card: photos meeting another card's, and photos lying on words.
 * A photo counts where it is drawn, not the box it is fitted into.
 */
const collisions = (page: Page) =>
  page.evaluate(async () => {
    const cards = [...document.querySelectorAll("main section article")];
    const photos = await Promise.all(
      cards.flatMap((card, at) =>
        [...card.querySelectorAll("img")].map(async (photo) => {
          photo.loading = "eager";
          await photo.decode();
          const box = photo.getBoundingClientRect();
          const shape = photo.naturalWidth / photo.naturalHeight;
          const width = Math.min(box.width, box.height * shape);
          const height = width / shape;
          // Where `object-position` puts it in its box, each way.
          const [across = 50, down = 50] = getComputedStyle(photo)
            .objectPosition.split(" ")
            .map(Number.parseFloat);
          const x = box.x + ((box.width - width) * across) / 100;
          const y = box.y + ((box.height - height) * down) / 100;
          return { at, bottom: y + height, left: x, right: x + width, top: y };
        })
      )
    );
    const meets = (a: (typeof photos)[number], b: DOMRect | typeof a) =>
      a.left < b.right - 2 &&
      b.left < a.right - 2 &&
      a.top < b.bottom - 2 &&
      b.top < a.bottom - 2;
    const words = cards.flatMap((card) =>
      [...card.querySelectorAll(":scope h3, :scope > p")].map((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect();
      })
    );
    return {
      // A card's own two photos, standing apart instead of one behind the other.
      apart: photos.flatMap((first, index) => {
        const second = photos[index + 1];
        const shared = second
          ? Math.min(first.right, second.right) -
            Math.max(first.left, second.left)
          : 0;
        return second?.at === first.at &&
          shared < (first.right - first.left) * 0.2
          ? [first.at]
          : [];
      }),
      onPhotos: photos.flatMap((first) =>
        photos
          .filter((second) => second.at > first.at && meets(first, second))
          .map((second) => `${first.at}-${second.at}`)
      ),
      onWords: photos.flatMap((photo) =>
        words.some((line) => line.width > 0 && meets(photo, line))
          ? [photo.at]
          : []
      ),
    };
  });

for (const size of [
  E2E.VIEWPORT.DESKTOP,
  { HEIGHT: 768, WIDTH: 1024 },
  { HEIGHT: 1024, WIDTH: 768 },
  E2E.VIEWPORT.PHONE,
]) {
  test(`at ${size.WIDTH}px no photo meets another card's, or lies on words`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: size.HEIGHT, width: size.WIDTH });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(address(ROUTE.HOME.PATH, "it"));
    expect(await collisions(page)).toEqual({
      apart: [],
      onPhotos: [],
      onWords: [],
    });
  });
}

test("while the facts are up, the same words under them step back", async ({
  page,
  isMobile,
}) => {
  await page.goto(address(ROUTE.HOME.PATH, "it"));
  const card = page
    .getByRole("region", { name: IT.Nav.amplifiers })
    .getByRole("article")
    .first();
  const title = card.getByRole("heading", { level: 3 });
  const strength = () =>
    title.evaluate((element) => Number(getComputedStyle(element).opacity));
  expect(await strength()).toBe(1);
  // Where nothing hovers the facts open under the title, and cover nothing.
  if (!isMobile) {
    await card.hover();
    await expect.poll(strength).toBeLessThanOrEqual(0.2);
  }
});

test.describe("where nothing hovers, two cards to a row", () => {
  const { HEIGHT, WIDTH } = E2E.VIEWPORT.PHONE_LANDSCAPE;
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { height: HEIGHT, width: WIDTH },
  });

  test("opening a card's facts leaves its neighbour as it was", async ({
    page,
  }) => {
    // Nothing still sliding when the finger lands.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(address(ROUTE.HOME.PATH, "it"));
    await page.waitForLoadState("networkidle");
    const cards = page
      .getByRole("region", { name: IT.Nav.amplifiers })
      .getByRole("article");
    // Laid out, so the lean and the arrival do not count.
    const tall = (at: number) =>
      cards.nth(at).evaluate((card) => (card as HTMLElement).offsetHeight);
    const closed = await tall(0);
    expect(await tall(1)).toBe(closed);
    await cards.nth(0).getByRole("button").tap();
    await expect.poll(() => tall(0)).toBeGreaterThan(closed);
    expect(await tall(1)).toBe(closed);
  });
});
