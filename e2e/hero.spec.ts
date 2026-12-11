import { expect, type Locator, type Page, test } from "@playwright/test";
import { inSequence } from "../scripts/media/utils/in-sequence";
import { HERO } from "../src/features/hero/constants/hero";
import { ROUTE } from "../src/features/i18n/constants/route";
import IT from "../src/features/i18n/translations/it.json" with {
  type: "json",
};
import MANIFEST from "../src/features/media/constants/media-manifest.json" with {
  type: "json",
};
import { SITE } from "../src/shared/constants/site";
import { E2E } from "./constants/e2e";
import { address } from "./utils/locale-path";

const DESKTOP_AND_PHONE = [
  { height: E2E.VIEWPORT.DESKTOP.HEIGHT, width: E2E.VIEWPORT.DESKTOP.WIDTH },
  { height: E2E.VIEWPORT.PHONE.HEIGHT, width: E2E.VIEWPORT.PHONE.WIDTH },
];
const HOME = address(ROUTE.HOME.PATH, "it");
const WIDE = {
  height: E2E.VIEWPORT.WIDE.HEIGHT,
  width: E2E.VIEWPORT.WIDE.WIDTH,
};
const AVIF = "**/*.avif";

const HEADINGS = [
  SITE.NAME,
  IT.Home.hero.valves.title,
  IT.Home.hero.wiring.title,
  IT.Home.hero.stage.title,
];

/** The empty cabinet is drawn by AI: it joins when its picture is published. */
const HAS_CABINET = Object.keys(MANIFEST.groups[HERO.GROUP].images).some(
  (key) => key.startsWith(HERO.LAYER.CABINET.STEM)
);

/** Back to front: where each layer ends, top to bottom. */
const PARTS = [
  ...(HAS_CABINET ? (["cabinet"] as const) : []),
  "valves",
  "wiring",
  "panel",
  "grille",
] as const;

const stage = (page: Page) => page.getByTestId("hero-stage");
const part = (page: Page, name: string) =>
  page.locator(`[data-part="${name}"]`);

/** Scrolls so that `progress` of the track's pinned distance is behind. */
const scrollTrack = (page: Page, progress: number) =>
  page.getByTestId("hero-track").evaluate((track, at) => {
    const { height, top } = track.getBoundingClientRect();
    window.scrollTo({
      behavior: "instant",
      top: window.scrollY + top + (height - window.innerHeight) * at,
    });
  }, progress);

const bits = (page: Page) => page.locator("[data-bit] img");

const opacities = (locator: Locator) =>
  locator.evaluateAll((all) =>
    all.map((element) =>
      Number(getComputedStyle(element.parentElement ?? element).opacity)
    )
  );

/** Each layer's middle, down the screen, in `PARTS` order. */
const middles = (page: Page) =>
  Promise.all(
    PARTS.map(async (name) => {
      const box = await part(page, name).locator("img").boundingBox();
      return (box?.y ?? Number.NaN) + (box?.height ?? 0) / 2;
    })
  );

/** The amplifier, then the gear: where each thing itself is, margins cut off. */
const solidBoxes = (page: Page) =>
  page.locator('[data-part="head"] img, [data-peer] img').evaluateAll((all) =>
    Promise.all(
      (all as HTMLImageElement[]).map(async (image) => {
        image.loading = "eager";
        await image.decode();
        const canvas = new OffscreenCanvas(100, 100);
        const context = canvas.getContext("2d");
        context?.drawImage(image, 0, 0, 100, 100);
        const data = context?.getImageData(0, 0, 100, 100).data ?? [];
        const solid = Array.from({ length: 10_000 }, (_, at) => at).filter(
          (at) => (data[at * 4 + 3] ?? 0) > 128
        );
        const across = solid.map((at) => at % 100);
        const down = solid.map((at) => Math.floor(at / 100));
        const { height, width, x, y } = image.getBoundingClientRect();
        return {
          bottom: y + (height * Math.max(...down)) / 100,
          left: x + (width * Math.min(...across)) / 100,
          right: x + (width * Math.max(...across)) / 100,
          top: y + (height * Math.min(...down)) / 100,
        };
      })
    )
  );

type Box = Awaited<ReturnType<typeof solidBoxes>>[number];

/** How far two boxes reach into each other, each way. */
const shared = (a: Box, b: Box) => ({
  tall: Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
  wide: Math.min(a.right, b.right) - Math.max(a.left, b.left),
});

/** Amplifier layers and gear that are showing under a line of the words. */
const underWords = (page: Page) =>
  page.evaluate(() => {
    const words = [
      ...document.querySelectorAll(".explode-copy :is(h1, h2, p)"),
    ].map((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    });
    const devices = [
      ...document.querySelectorAll("[data-part], [data-peer]"),
    ].filter((device) => Number(getComputedStyle(device).opacity) > 0.15);
    return devices
      .map((device) => device.querySelector("img"))
      .filter((image) => {
        const box = image?.getBoundingClientRect();
        // A cut-out photo has a clear margin round the thing itself.
        const margin = (box?.width ?? 0) * 0.05;
        return words.some(
          (line) =>
            box !== undefined &&
            line.right > box.left + margin &&
            line.left < box.right - margin &&
            line.bottom > box.top + margin &&
            line.top < box.bottom - margin
        );
      })
      .map((image) => image?.getAttribute("src"));
  });

/** Scroll-driven styles are drawn on a later frame than the scroll. */
const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((done) => {
        requestAnimationFrame(() => requestAnimationFrame(done));
      })
  );

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the amplifier stands open, with no words on it", async ({ page }) => {
    await page.goto(HOME);
    await expect(
      page.getByTestId("hero-track").getByRole("heading")
    ).toHaveText(HEADINGS);
    await expect(stage(page)).not.toHaveCSS("position", "sticky");
    await expect(stage(page)).toHaveText("");
    const order = await middles(page);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(await opacities(bits(page))).toEqual(HERO.BITS.map(() => 1));
  });
});

test("the motion keeps its timeline through the build", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await expect(part(page, "valves")).toHaveCSS(
    "animation-timeline",
    "--explode"
  );
});

test("the amplifier starts closed and ends blown apart", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await expect(part(page, "head")).toHaveCSS("opacity", "1");
  expect(await opacities(bits(page))).toEqual(HERO.BITS.map(() => 0));
  const width = (await stage(page).boundingBox())?.width ?? 0;

  await scrollTrack(page, 1);
  await expect(part(page, "head")).toHaveCSS("opacity", "0");
  await Promise.all(
    PARTS.map((name) => expect(part(page, name)).toHaveCSS("opacity", "1"))
  );
  await expect
    .poll(() => opacities(bits(page)))
    .toEqual(HERO.BITS.map(() => 1));
  // Flown out, not heaped: from one side of the stage to the other.
  const lefts = await bits(page).evaluateAll((all) =>
    all.map((bit) => bit.getBoundingClientRect().left)
  );
  expect(Math.max(...lefts) - Math.min(...lefts)).toBeGreaterThan(width * 0.6);
});

test("a phone on its side gets the still version", async ({ page }) => {
  await page.setViewportSize({
    height: E2E.VIEWPORT.PHONE_LANDSCAPE.HEIGHT,
    width: E2E.VIEWPORT.PHONE_LANDSCAPE.WIDTH,
  });
  await page.goto(HOME);
  await expect(stage(page)).not.toHaveCSS("position", "sticky");
  await Promise.all(
    HEADINGS.map(async (name) => {
      const heading = page.getByRole("heading", { name });
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
    })
  );
});

test("words stay when the pictures do not load", async ({ page }) => {
  await page.route(AVIF, (route) => route.abort());
  await page.goto(HOME);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // One picture says what the stage shows; the flying parts are decoration.
  const alts = await stage(page)
    .locator("img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("alt")));
  expect(alts.filter(Boolean)).toEqual([IT.Home.parts.head.alt]);
  expect(alts).toHaveLength(
    1 + PARTS.length + HERO.BITS.length + HERO.PEERS.length
  );
});

test("no layer under the photo is ever half there", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  const layers = page.locator(
    '[data-testid="hero-stage"] [data-part]:not([data-part="head"])'
  );
  await inSequence([0.1, 0.2, 0.5, 0.8, 0.9], async (progress) => {
    await scrollTrack(page, progress);
    await expect
      .poll(() =>
        layers.evaluateAll((all) =>
          all
            .map((layer) => Number(getComputedStyle(layer).opacity))
            .filter((opacity) => opacity > 0 && opacity < 1)
        )
      )
      .toEqual([]);
  });
});

test("the photo dissolves into its layers instead of blinking out", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await scrollTrack(page, 0.12);
  await expect
    .poll(() =>
      part(page, "head").evaluate((head) => {
        const opacity = Number(getComputedStyle(head).opacity);
        return opacity > 0.1 && opacity < 0.9;
      })
    )
    .toBe(true);
});

/** Where every loose part and layer is drawn, to the pixel. */
const placed = (page: Page) =>
  page
    .locator('[data-bit] img, [data-part]:not([data-part="head"]) img')
    .evaluateAll((all) =>
      all.map((image) => {
        const { x, y } = image.getBoundingClientRect();
        // The stage is pinned, so a part at rest has not moved on screen.
        return `${Math.round(x)},${Math.round(y)}`;
      })
    );

test("the explosion is complete well before the scroll ends", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await scrollTrack(page, 0.78);
  await expect
    .poll(() => opacities(bits(page)))
    .toEqual(HERO.BITS.map(() => 1));
  await settle(page);
  const early = await placed(page);
  await scrollTrack(page, 0.95);
  await settle(page);
  expect(await placed(page)).toEqual(early);
});

/** Small laptops and tablets, where the stage is shortest for its width. */
const SCREENS = [
  { height: 844, width: 390 },
  { height: 1024, width: 768 },
  { height: 600, width: 1024 },
  { height: 720, width: 1280 },
  WIDE,
];

for (const size of SCREENS) {
  test(`no layer is cut off at ${size.width}x${size.height}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    await scrollTrack(page, 1);
    await expect
      .poll(async () => {
        const within = await stage(page).boundingBox();
        const boxes = await page
          .locator("[data-part]:not([data-part=head]) img")
          .evaluateAll((all) =>
            all.map((image) => image.getBoundingClientRect().toJSON())
          );
        return boxes.filter(
          (box) =>
            box.left < (within?.x ?? 0) - 1 ||
            box.top < (within?.y ?? 0) - 1 ||
            box.right > (within?.x ?? 0) + (within?.width ?? 0) + 1 ||
            box.bottom > (within?.y ?? 0) + (within?.height ?? 0) + 1
        ).length;
      })
      .toBe(0);
  });
}

/** Parts whose picture crosses an edge of the stage, which clips it. */
const strays = async (page: Page) => {
  const within = await stage(page).boundingBox();
  const boxes = await bits(page).evaluateAll((all) =>
    all.map((image) => ({
      box: image.getBoundingClientRect().toJSON(),
      name: image.getAttribute("src"),
    }))
  );
  return boxes
    .filter(
      ({ box }) =>
        box.left < (within?.x ?? 0) - 1 ||
        box.top < (within?.y ?? 0) - 1 ||
        box.right > (within?.x ?? 0) + (within?.width ?? 0) + 1 ||
        box.bottom > (within?.y ?? 0) + (within?.height ?? 0) + 1
    )
    .map(({ name }) => name);
};

for (const size of SCREENS) {
  for (const reducedMotion of ["reduce", "no-preference"] as const) {
    test(`no loose part is cut off at ${size.width}x${size.height}, motion ${reducedMotion}`, {
      tag: E2E.TAG.CHROMIUM_ONLY,
    }, async ({ page }) => {
      await page.emulateMedia({ reducedMotion });
      await page.setViewportSize(size);
      await page.goto(HOME);
      if (reducedMotion === "no-preference") {
        await scrollTrack(page, 1);
      }
      await expect.poll(() => strays(page)).toEqual([]);
    });
  }
}

test("the parts fade in one after another", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await scrollTrack(page, 0.1);
  await expect
    .poll(async () => {
      const seen = await opacities(bits(page));
      return (
        seen.includes(0) &&
        seen.filter((value) => value > 0.1 && value < 0.9).length >= 4
      );
    })
    .toBe(true);
});

/** Red + green + blue of the hero's ground, out of 765. */
const groundLight = (page: Page) =>
  page.getByTestId("hero-track").evaluate((track) => {
    const ground = getComputedStyle(track.closest("section") ?? track);
    const channels = ground.backgroundColor.match(/\d+/g) ?? [];
    return channels.slice(0, 3).reduce((sum, value) => sum + Number(value), 0);
  });

test("the hero follows the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(HOME);
  expect(await groundLight(page)).toBeGreaterThan(600);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(() => groundLight(page)).toBeLessThan(100);
});

test("the hero stands on the same ground as the rest of the site", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(HOME);
  const [hero, body] = await page.evaluate(() =>
    ['[data-testid="hero-track"]', "body"].map((selector) => {
      const found = document.querySelector(selector);
      return getComputedStyle(found?.closest("section") ?? document.body)
        .backgroundColor;
    })
  );
  expect(hero).toBe(body);
});

test("a red line under the header fills as the story is read", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  const line = page.getByTestId("hero-progress");
  const header = await page.getByRole("banner").boundingBox();
  const screen = page.viewportSize()?.width ?? 0;
  const filled = async () => (await line.boundingBox())?.width ?? 0;
  await expect.poll(filled).toBeLessThan(screen * 0.05);
  await scrollTrack(page, 0.5);
  await expect.poll(filled).toBeGreaterThan(screen * 0.35);
  expect((await line.boundingBox())?.y).toBeCloseTo(header?.height ?? 0, 0);
  await scrollTrack(page, 1);
  await expect.poll(filled).toBeGreaterThan(screen * 0.95);
});

test("the page scrolls without a scrollbar", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
});

test("parts fly in front of the amplifier, not only behind it", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  await scrollTrack(page, 1);
  await expect
    .poll(() =>
      bits(page).evaluateAll(
        (all) =>
          all.filter((image) => {
            const { height, width, x, y } = image.getBoundingClientRect();
            const stack = document.elementsFromPoint(
              x + width / 2,
              y + height / 2
            );
            const layer = stack.findIndex(
              (element) =>
                element.matches('img[class*="explode-tilt"]') ||
                element.closest('[data-part]:not([data-part="head"])')
            );
            return layer > stack.indexOf(image) && stack.includes(image);
          }).length
      )
    )
    .toBeGreaterThanOrEqual(3);
});

for (const size of DESKTOP_AND_PHONE) {
  test(`the words stay on top of the explosion at ${size.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    await inSequence(HEADINGS, async (name) => {
      const heading = page.getByRole("heading", { name });
      await heading.evaluate((element) =>
        element.scrollIntoView({ behavior: "instant", block: "center" })
      );
      await expect
        .poll(() =>
          heading.evaluate((element) => {
            const box = element.getBoundingClientRect();
            return element.contains(
              document.elementFromPoint(box.x + 8, box.y + box.height / 2)
            );
          })
        )
        .toBe(true);
    });
  });
}

test("the words are the focus: set in, in full ink, over a dimmed burst", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.setViewportSize({
    height: E2E.VIEWPORT.DESKTOP.HEIGHT,
    width: E2E.VIEWPORT.DESKTOP.WIDTH,
  });
  await page.goto(HOME);
  const track = page.getByTestId("hero-track");
  const title = track.getByRole("heading", { level: 1 });
  const body = track.getByText(IT.Home.hero.intro.body);
  expect((await title.boundingBox())?.x).toBeGreaterThanOrEqual(64);
  const ink = await title.evaluate(
    (element) => getComputedStyle(element).color
  );
  await expect(body).toHaveCSS("color", ink);

  await scrollTrack(page, 0.8);
  const dim = () =>
    stage(page).evaluate((element) =>
      Number(getComputedStyle(element).opacity)
    );
  await expect.poll(dim).toBeLessThan(0.9);
  expect(await dim()).toBeGreaterThan(0.3);
});

test.describe("reduced motion on a phone", () => {
  test.use({
    contextOptions: { reducedMotion: "reduce" },
    viewport: {
      height: E2E.VIEWPORT.PHONE.HEIGHT,
      width: E2E.VIEWPORT.PHONE.WIDTH,
    },
  });

  test("the name comes before the parts", async ({ page }) => {
    await page.goto(HOME);
    const name = await page.getByRole("heading", { level: 1 }).boundingBox();
    const amp = await stage(page).boundingBox();
    expect(name?.y).toBeLessThan(amp?.y ?? 0);
  });
});

/** The stage and the closed amplifier in it, on a desktop. */
const closedOnDesktop = async (page: Page) => {
  await page.setViewportSize(WIDE);
  await page.goto(HOME);
  return {
    amp: await part(page, "head").locator("img").boundingBox(),
    within: await stage(page).boundingBox(),
  };
};

test("on a desktop the first words sit mid screen, the gear low right", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  const { amp, within } = await closedOnDesktop(page);
  const track = page.getByTestId("hero-track");
  const title = await track.getByRole("heading", { level: 1 }).boundingBox();
  const body = await track.getByText(IT.Home.hero.intro.body).boundingBox();
  const height = within?.height ?? 0;
  const words = ((title?.y ?? 0) + (body?.y ?? 0) + (body?.height ?? 0)) / 2;
  const middle = (within?.y ?? 0) + height / 2;
  expect(Math.abs(words - middle)).toBeLessThan(height * 0.1);
  expect((amp?.x ?? 0) + (amp?.width ?? 0) / 2).toBeGreaterThan(
    (within?.x ?? 0) + (within?.width ?? 0) * 0.58
  );
  expect((amp?.y ?? 0) + (amp?.height ?? 0) / 2).toBeGreaterThan(
    (within?.y ?? 0) + height * 0.72
  );
});

/**
 * Short and tall phones, and a small window. `air` is the least clear ground
 * above the words and under the gear, as shares of the stage: a tall screen
 * has room to bring both in from its edges.
 */
const NARROW = [
  { air: 0, height: 667, width: 390 },
  { air: 0.09, height: 844, width: 390 },
  { air: 0.09, height: 932, width: 430 },
  { air: 0, height: 730, width: 815 },
];

for (const { air, ...size } of NARROW) {
  test(`words high, big gear low, at ${size.width}x${size.height}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    await settle(page);
    const within = await stage(page).boundingBox();
    const amp = await part(page, "head").locator("img").boundingBox();
    const eyebrow = await page
      .getByTestId("hero-track")
      .getByText(IT.Home.hero.intro.eyebrow)
      .boundingBox();
    const height = within?.height ?? 0;
    const over = (eyebrow?.y ?? 0) - (within?.y ?? 0);
    expect(over).toBeGreaterThanOrEqual(height * air);
    expect(over).toBeLessThan(height * 0.18);
    const gap =
      (within?.y ?? 0) + height - ((amp?.y ?? 0) + (amp?.height ?? 0));
    expect(gap).toBeGreaterThanOrEqual(height * air);
    expect(gap).toBeLessThan(height * 0.18);
    // As big as the screen's shape allows.
    expect(amp?.width).toBeGreaterThan(
      Math.min((within?.width ?? 0) * 0.74, height * 0.6)
    );
    // On a tablet the full words may cross the gear; on a phone nothing does.
    if (size.width < 768) {
      expect(await underWords(page)).toEqual([]);
    }
  });
}

test("other SAE gear stands behind, and leaves as the amplifier opens", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  const peers = () =>
    page
      .locator("[data-peer]")
      .evaluateAll((all) =>
        all.map((peer) => Number(getComputedStyle(peer).opacity))
      );
  await expect
    .poll(async () => (await peers()).filter((value) => value > 0.3).length)
    .toBeGreaterThanOrEqual(2);
  await scrollTrack(page, 0.8);
  await expect.poll(peers).toEqual(HERO.PEERS.map(() => 0));
});

test("the gear behind is tucked in close, partly hidden", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  const amp = await part(page, "head").locator("img").boundingBox();
  const peers = await page.locator("[data-peer] img").evaluateAll((all) =>
    all.map((image) => {
      const { height, width, x, y } = image.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })
  );
  expect(peers).toHaveLength(HERO.PEERS.length);
  const edge = amp?.x ?? 0;
  const lid = amp?.y ?? 0;
  // Each one's middle is just over the amplifier's top edge, within its width.
  expect(
    peers.filter(
      (middle) =>
        middle.x < edge ||
        middle.x > edge + (amp?.width ?? 0) ||
        middle.y < lid - (amp?.height ?? 0) ||
        middle.y > lid
    )
  ).toEqual([]);
});

for (const size of [
  // Narrower desktops give the words the room, even over the gear.
  WIDE,
  { height: 1080, width: 1920 },
]) {
  test(`no device sits under the words at ${size.width}x${size.height}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    await inSequence([0, 0.15, 0.4, 0.8], async (progress) => {
      await scrollTrack(page, progress);
      await settle(page);
      expect(await underWords(page)).toEqual([]);
    });
  });
}

test("each piece of gear behind can be told apart", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  // The first box is the amplifier's, which is in front of them all.
  const [, ...gear] = await solidBoxes(page);
  const area = (wide: number, tall: number) =>
    Math.max(0, wide) * Math.max(0, tall);
  const hidden = gear.flatMap((first, index) =>
    gear.slice(index + 1).map((second) => {
      const { wide, tall } = shared(first, second);
      const smaller = Math.min(
        ...[first, second].map((box) =>
          area(box.right - box.left, box.bottom - box.top)
        )
      );
      return area(wide, tall) / smaller;
    })
  );
  // The front row hides the foot of the back one, never the thing itself.
  expect(Math.max(...hidden)).toBeLessThan(0.35);
});

/** How far back the burst stands once words cross it: paper needs more. */
const BEHIND = [
  { height: 844, least: 0.15, most: 0.3, scheme: "light", width: 390 },
  { height: 844, least: 0.35, most: 0.6, scheme: "dark", width: 390 },
  { ...WIDE, least: 0.25, most: 0.45, scheme: "light" },
  { ...WIDE, least: 0.65, most: 0.85, scheme: "dark" },
] as const;

for (const { height, least, most, scheme, width } of BEHIND) {
  test(`the burst steps back behind the words at ${width}, ${scheme}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize({ height, width });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(HOME);
    await scrollTrack(page, 0.8);
    const whole = () =>
      stage(page).evaluate((element) =>
        Number(getComputedStyle(element).opacity)
      );
    await expect.poll(whole).toBeLessThan(most);
    expect(await whole()).toBeGreaterThan(least);
  });
}

test("on a desktop the closed amplifier and its gear fill the screen", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  const { amp, within } = await closedOnDesktop(page);
  const tops = await page
    .locator("[data-peer] img")
    .evaluateAll((all) =>
      all.map((image) => image.getBoundingClientRect().top)
    );
  expect(amp?.width).toBeGreaterThan((within?.width ?? 0) * 0.48);
  expect(Math.min(...tops) - (within?.y ?? 0)).toBeLessThan(
    (within?.height ?? 0) * 0.3
  );
});

for (const { name, size, shown, hidden } of [
  {
    hidden: IT.Home.hero.wiring.body,
    name: "a phone",
    shown: IT.Home.hero.wiring.short,
    size: { height: 844, width: 390 },
  },
  {
    hidden: IT.Home.hero.wiring.short,
    name: "a tablet",
    shown: IT.Home.hero.wiring.body,
    size: { height: 1024, width: 768 },
  },
  {
    hidden: IT.Home.hero.wiring.short,
    name: "a desktop",
    shown: IT.Home.hero.wiring.body,
    size: WIDE,
  },
]) {
  test(`the story is told in the words made for ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const track = page.getByTestId("hero-track");
    await expect(track.getByText(shown)).toBeVisible();
    await expect(track.getByText(hidden)).toBeHidden();
  });
}

for (const size of DESKTOP_AND_PHONE) {
  test(`the story is told in under two and a half screens at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const track = await page.getByTestId("hero-track").boundingBox();
    expect(track?.height).toBeLessThan(size.height * 2.5);
  });
}

const fontSize = (target: Locator) =>
  target.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize)
  );

test("all the gear stands behind on a phone too", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto(HOME);
  const shown = page.locator("[data-peer] img").filter({ visible: true });
  await expect(shown).toHaveCount(HERO.PEERS.length);
});

test("the words follow the type scale, two pixels over it when narrow", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  const track = page.getByTestId("hero-track");
  const title = track.getByRole("heading", { level: 1 });
  await page.setViewportSize(WIDE);
  await page.goto(HOME);
  // 4.75rem and 1.5rem on the desktop root of 18px.
  expect(await fontSize(title)).toBeCloseTo(85.5);
  expect(await fontSize(track.getByText(IT.Home.hero.intro.body))).toBeCloseTo(
    27
  );
  await page.setViewportSize({ height: 844, width: 390 });
  // 1.125rem at 16px, plus 2px.
  expect(await fontSize(track.getByText(IT.Home.hero.intro.short))).toBeCloseTo(
    20
  );
});

for (const width of [1024, 1100]) {
  test(`the words have room at ${width}: the name in two lines`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize({ height: 800, width });
    await page.goto(HOME);
    const lines = await page
      .getByRole("heading", { level: 1 })
      .evaluate(
        (element) =>
          element.getBoundingClientRect().height /
          Number.parseFloat(getComputedStyle(element).lineHeight)
      );
    expect(Math.round(lines)).toBeLessThanOrEqual(2);
  });
}

for (const size of DESKTOP_AND_PHONE) {
  test(`the words stand in from the page's edge at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const copy = page.locator(".explode-copy");
    await expect(copy).toHaveCSS(
      "padding-left",
      size.width < 768 ? "8px" : "9px"
    );
  });

  test(`a title's red travels with the scroll at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const ink = page
      .getByTestId("hero-track")
      .getByRole("heading", { level: 2 })
      .first()
      .locator("span");
    const at = async (block: ScrollLogicalPosition) => {
      await ink.evaluate(
        (element, where) =>
          element.scrollIntoView({ behavior: "instant", block: where }),
        block
      );
      await settle(page);
      return ink.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).backgroundPositionX)
      );
    };
    const low = await at("end");
    const middle = await at("center");
    // Still on its way in mid screen: neither run out nor yet to start.
    expect(middle).toBeGreaterThan(25);
    expect(middle).toBeLessThan(75);
    expect(low).toBeGreaterThan(middle + 10);
  });

  test(`words fall back as they leave the screen at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const intro = page.locator(".explode-intro");
    const opacity = () =>
      intro.evaluate((element) => Number(getComputedStyle(element).opacity));
    expect(await opacity()).toBe(1);
    await page.evaluate(
      (down) => window.scrollTo({ behavior: "instant", top: down }),
      size.height * 0.6
    );
    await expect.poll(opacity).toBeLessThan(0.7);
  });
}

for (const size of DESKTOP_AND_PHONE) {
  test(`the gear is one huddle, nothing floating, at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    await settle(page);
    const boxes = await solidBoxes(page);
    // Spread out from the amplifier through whatever overlaps.
    const reached = new Set([0]);
    for (const from of reached) {
      for (const [to, box] of boxes.entries()) {
        const { wide, tall } = shared(boxes[from] ?? box, box);
        if (wide > 6 && tall > 6) {
          reached.add(to);
        }
      }
    }
    expect(reached.size).toBe(boxes.length);
  });
}

test("the scrim for the words comes only once the page scrolls", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.setViewportSize(WIDE);
  await page.goto(HOME);
  const scrim = () =>
    stage(page).evaluate((element) =>
      Number(getComputedStyle(element, "::after").opacity)
    );
  await expect.poll(scrim).toBe(0);
  await scrollTrack(page, 0.8);
  await expect.poll(scrim).toBe(1);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`the words carry a shadow of the ${colorScheme} ground`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(HOME);
    const track = page.getByTestId("hero-track");
    const ground = await page
      .locator("body")
      .evaluate((element) => getComputedStyle(element).backgroundColor);
    const body = track.getByText(IT.Home.hero.intro.body);
    expect(
      await body.evaluate((element) => getComputedStyle(element).textShadow)
    ).toContain(ground);
    await expect(body).toHaveCSS("font-weight", "500");
    // A title's ink is a clipped gradient, which a text shadow would cover.
    const title = track.getByRole("heading", { level: 1 });
    await expect(title).toHaveCSS("text-shadow", "none");
    expect(
      await title.evaluate((element) => getComputedStyle(element).filter)
    ).toContain("drop-shadow");
  });
}

/** The clear space between each block of the hero's words and the next. */
const gapsBetweenBeats = (page: Page) =>
  page.locator(".explode-beat").evaluateAll((beats) => {
    // Layout positions: the rise and the fall back move only the paint.
    const edges = beats.map((beat) => {
      const section = beat as HTMLElement;
      const lines = ([...section.children] as HTMLElement[])
        .filter((line) => line.offsetHeight > 0)
        .map((line) => {
          // A moving section is its lines' offset parent; a still one is not.
          const from = line.offsetParent === section ? section.offsetTop : 0;
          const top = from + line.offsetTop;
          return { bottom: top + line.offsetHeight, top };
        });
      return { bottom: lines.at(-1)?.bottom ?? 0, top: lines.at(0)?.top ?? 0 };
    });
    return edges
      .slice(1)
      .map((next, index) => next.top - (edges[index]?.bottom ?? 0));
  });

for (const size of DESKTOP_AND_PHONE) {
  test(`one block of words follows close on the next at ${size.width}`, {
    tag: E2E.TAG.CHROMIUM_ONLY,
  }, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const [afterIntro = 0, ...between] = await gapsBetweenBeats(page);
    for (const gap of between) {
      expect(gap).toBeLessThan(size.height * 0.16);
    }
    // The first screen is the name's own: the next block starts under it.
    expect(afterIntro).toBeGreaterThan(0);
    const next = await page
      .getByRole("heading", { level: 2 })
      .first()
      .boundingBox();
    expect(next?.y).toBeGreaterThanOrEqual(size.height);
  });
}

test("the amplifier's bottom edge runs straight, nothing bitten out of it", {
  tag: E2E.TAG.CHROMIUM_ONLY,
}, async ({ page }) => {
  await page.goto(HOME);
  const worst = await part(page, "head")
    .locator("img")
    .evaluate(async (element) => {
      const image = element as HTMLImageElement;
      await image.decode();
      const { naturalHeight: tall, naturalWidth: wide } = image;
      const canvas = new OffscreenCanvas(wide, tall);
      const context = canvas.getContext("2d");
      context?.drawImage(image, 0, 0);
      const data = context?.getImageData(0, 0, wide, tall).data ?? [];
      // The lowest solid pixel of each column, between the two corners.
      const edge = Array.from({ length: 81 }, (_, step) => {
        const x = Math.round(wide * (0.1 + step * 0.01));
        let y = tall - 1;
        while (y > 0 && (data[(y * wide + x) * 4 + 3] ?? 0) <= 128) {
          y -= 1;
        }
        return y;
      });
      const first = edge.at(0) ?? 0;
      const last = edge.at(-1) ?? 0;
      return Math.max(
        ...edge.map(
          (y, at) =>
            Math.abs(y - first - ((last - first) * at) / (edge.length - 1)) /
            tall
        )
      );
    });
  expect(worst).toBeLessThan(0.007);
});
