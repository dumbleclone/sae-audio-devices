// Captures every page and state of the site at each breakpoint, then writes
// index.html (the gallery) beside the shots. Needs the site running:
//   pnpm dev   (port 4100)   then   node docs/design/states/capture.mjs
// BASE=http://localhost:8790 points it at `pnpm preview` instead.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const HERE = dirname(fileURLToPath(import.meta.url));
const SHOTS = join(HERE, "shots");
const BASE = process.env.BASE ?? "http://localhost:4100";
const MESSAGES = (l) =>
  JSON.parse(
    readFileSync(
      join(HERE, `../../../src/features/i18n/translations/${l}.json`),
      "utf8"
    )
  );

const WIDTHS = [375, 640, 768, 1024, 1280, 1536];
const HEIGHT = 800;
const LOCALES = ["it", "en"];
const THEMES = ["light", "dark"];
const PHONE_MAX = 767; // header turns from sheet to inline nav at md (768)

// path(l): the address in language l. Italian is served at the root.
const at = (it, en) => (l) => (l === "it" ? it : `/en${en}`);
const MODELS = [
  ["overdrive-special", "amplificatori", "amplifiers", "Amplifier"],
  ["steel-string-singer", "amplificatori", "amplifiers", "Amplifier"],
  ["blue-deluxe", "amplificatori", "amplifiers", "Amplifier"],
  ["ultraphonix", "amplificatori", "amplifiers", "Amplifier"],
  ["rocker", "amplificatori", "amplifiers", "Amplifier"],
  ["dumblelator", "amplificatori", "amplifiers", "Accessory"],
  ["cabinet-1x12", "cabinet", "cabinets", "Cabinet"],
  ["cabinet-2x12", "cabinet", "cabinets", "Cabinet"],
];

/** kind: "full" = whole page; "view" = first screen only (fixed overlays). */
const PAGES = [
  {
    group: "Pages",
    id: "home",
    kind: "full",
    path: at("/", ""),
    title: "Home",
  },
  {
    group: "Pages",
    id: "lab",
    kind: "full",
    path: at("/laboratorio", "/lab"),
    title: "Lab",
  },
  {
    group: "Pages",
    id: "contact",
    kind: "full",
    path: at("/contatti", "/contact"),
    title: "Contact",
  },
  ...MODELS.map(([slug, it, en, kind]) => ({
    group: "Model detail",
    id: slug,
    kind: "full",
    path: at(`/${it}/${slug}`, `/${en}/${slug}`),
    title: `${slug} (${kind})`,
  })),
  {
    group: "Errors & states",
    id: "404",
    kind: "view",
    path: at("/nope-xyz", "/nope-xyz"),
    title: "404: unknown address",
  },
  {
    group: "Errors & states",
    id: "404-section",
    kind: "view",
    path: at("/cabinet/rocker", "/cabinets/rocker"),
    title: "404: Model in the wrong section",
  },
  {
    group: "Errors & states",
    id: "offline",
    kind: "view",
    path: at("/it/offline", "/offline"),
    title: "Offline page (service worker fallback)",
  },
  {
    group: "Errors & states",
    id: "offline-banner",
    kind: "view",
    path: at("/", ""),
    prep: "offlineBanner",
    title: "No connection: banner while a navigation waits",
  },
  {
    group: "Errors & states",
    id: "error",
    kind: "view",
    note: "Composed: the Offline page's real markup with Common.Error text",
    path: at("/it/offline", "/offline"),
    prep: "error",
    title: "Error boundary (error.tsx), with digest",
  },
  {
    group: "Errors & states",
    id: "global-error",
    kind: "view",
    note: "Composed: as above, header and footer removed",
    path: at("/it/offline", "/offline"),
    prep: "globalError",
    title: "Global error (global-error.tsx), no header or footer",
  },
  {
    group: "Errors & states",
    id: "loading",
    kind: "view",
    note: "The site has no loading.tsx or skeletons; this is every image request held open",
    noWait: true,
    path: at("/", ""),
    prep: "loading",
    title: "Loading: images still pending (Home)",
  },
  {
    group: "Errors & states",
    id: "loading-model",
    kind: "view",
    noWait: true,
    path: at("/amplificatori/rocker", "/amplifiers/rocker"),
    prep: "loading",
    title: "Loading: images still pending (Model)",
  },
  {
    group: "Errors & states",
    id: "menu",
    kind: "view",
    path: at("/", ""),
    phoneOnly: true,
    prep: "menu",
    title: "Mobile menu open",
  },
];

const tr = (l) => MESSAGES(l).Common;

const prep = {
  async error(page, _ctx, l) {
    await morph(page, { ...tr(l).Error, withDigest: true });
  },
  async globalError(page, _ctx, l) {
    await morph(page, { ...tr(l).Error, withDigest: true });
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("header, footer")) {
        el.remove();
      }
    });
  },
  loading: async () => {}, // the route hold is set before navigation
  async menu(page) {
    await page
      .locator('[data-slot="sheet-trigger"]')
      .first()
      .evaluate((el) => el.click());
    await page.waitForTimeout(600);
  },
  async offlineBanner(page, ctx) {
    await ctx.setOffline(true);
    // A script click: at some widths the link sits in a hover menu. A Model page
    // nothing has prefetched, so the navigation has to wait for the network.
    await page
      .locator(
        'a[href$="amplifiers/ultraphonix"], a[href$="amplificatori/ultraphonix"]'
      )
      .first()
      .evaluate((el) => el.click());
    await page.waitForTimeout(1200);
  },
};

// Rewrites the Offline page's notice into the error notice (same NoticeFrame).
async function morph(page, m) {
  await page.evaluate((m) => {
    const h1 = document.querySelector("h1");
    h1.textContent = m.title;
    h1.nextElementSibling.textContent = m.description;
    const btn = h1.closest("div").parentElement.querySelector("button");
    if (btn) {
      btn.lastChild.textContent = m.retry;
    }
    const ref = document.createElement("p");
    ref.className =
      "rounded-lg bg-muted px-3 py-1 text-muted-foreground text-sm";
    ref.textContent = m.reference.replace("{digest}", "1842753609");
    h1.nextElementSibling.after(ref);
  }, m);
}

const jobs = [];
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
for (const p of PAGES.filter((p) => !ONLY || ONLY.test(p.id))) {
  for (const l of LOCALES) {
    for (const theme of THEMES) {
      for (const w of WIDTHS) {
        if (p.phoneOnly && w > PHONE_MAX) {
          continue;
        }
        jobs.push({ l, p, theme, w });
      }
    }
  }
}

const browser = await chromium.launch();
mkdirSync(SHOTS, { recursive: true });
const manifest = [];
let done = 0;

async function run({ p, l, theme, w }) {
  const file = `${p.id}_${l}_${theme}_${w}.jpg`;
  const ctx = await browser.newContext({
    colorScheme: theme,
    locale: l === "it" ? "it-IT" : "en-US",
    reducedMotion: "reduce",
    viewport: { height: HEIGHT, width: w },
  });
  const page = await ctx.newPage();
  if (p.prep === "loading") {
    await page.route(/\.(jpe?g|png|webp|avif)(\?|$)|\/_next\/image/, () => {});
  }
  try {
    await page.goto(BASE + p.path(l), {
      timeout: 90_000,
      waitUntil: p.noWait ? "domcontentloaded" : "load",
    });
    if (!p.noWait) {
      await page
        .waitForLoadState("networkidle", { timeout: 15_000 })
        .catch(() => {});
    }
    // Next's dev overlay and indicator are not the site.
    await page.addStyleTag({
      content: "nextjs-portal{display:none!important}",
    });
    if (p.prep) {
      await prep[p.prep](page, ctx, l);
    } else {
      await page.waitForTimeout(400);
    }
    if (p.noWait) {
      await page.waitForTimeout(800);
    }
    await page.screenshot({
      fullPage: p.kind === "full",
      path: join(SHOTS, file),
      quality: 72,
      type: "jpeg",
    });
    manifest.push({ file, id: p.id, l, theme, w });
  } catch (e) {
    console.error("FAIL", file, e.message.split("\n")[0]);
  } finally {
    await ctx.close();
    if (++done % 20 === 0) {
      console.log(`${done}/${jobs.length}`);
    }
  }
}

// A small pool: the dev server compiles each route on its first hit.
const queue = [...jobs];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let j = queue.shift(); j; j = queue.shift()) {
      await run(j);
    }
  })
);
await browser.close();

// Built from the files on disk, so a partial run (ONLY) keeps earlier shots.
const shots = readdirSync(SHOTS)
  .map((file) => {
    const [id, l, theme, w] = file.replace(".jpg", "").split("_");
    return { file, id, l, theme, w: Number(w) };
  })
  .filter((s) => s.w);
const pages = PAGES.map(({ id, group, title, note }) => ({
  group,
  id,
  note,
  title,
}));
writeFileSync(
  join(HERE, "index.html"),
  readFileSync(join(HERE, "template.html"), "utf8").replace(
    "/*DATA*/",
    `const DATA=${JSON.stringify({ base: BASE, pages, shots, widths: WIDTHS })};`
  )
);
console.log(`done: ${manifest.length}/${jobs.length} shots`);
