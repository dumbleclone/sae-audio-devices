import { getTranslations } from "next-intl/server";
import { MediaImage } from "@/features/media/components/media-image";
import {
  findMediaImageKey,
  resolveMediaImage,
} from "@/features/media/utils/media-entry";
import { publishedStem } from "@/features/media/utils/published-stem";
import { cn } from "@/shared/utils/cn";
import { HERO } from "../constants/hero";

const { BIT_SIZES, BITS, GROUP, LAYER, SIZES } = HERO;

/**
 * Half the box a turned picture fills, across and down, in widths of the
 * picture: what explode.css needs to keep a loose part off the stage's edges.
 */
const halfBox = (stem: string, turn: number) => {
  const { height, width } = resolveMediaImage(GROUP, stem);
  const radians = (turn * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const tall = height / width;
  return { x: (cos + tall * sin) / 2, y: (sin + tall * cos) / 2 };
};

/**
 * A picture's own shape, for the box that holds it: the picture fills the box
 * (`size-full`), so its size is set, never `auto`, which the browser reports
 * for a lazy image ("Lazy-loaded images should have explicit dimensions").
 */
const shape = (group: string, stem: string) => {
  const { height, width } = resolveMediaImage(group, stem);
  return `${width} / ${height}`;
};

/**
 * The Ultraphonix as its layers and loose components, a picture with no words.
 * Every layer is the whole master canvas, so stacked they are the front photo.
 * The base styles hold it blown apart; where the browser can, explode.css
 * closes it and lets the scroll open it.
 */
export const ExplodingAmp = async ({ className }: { className?: string }) => {
  const t = await getTranslations("Home.parts");
  // The empty cabinet is only ever a drawing: until one is published, the
  // amplifier opens without it.
  const cabinet =
    findMediaImageKey(GROUP, LAYER.CABINET.STEM) && LAYER.CABINET.STEM;
  const layers = [
    cabinet && { id: "cabinet", stem: cabinet },
    { id: "valves", stem: LAYER.VALVES.STEM },
    { id: "wiring", stem: LAYER.WIRING.STEM },
    { id: "panel", stem: LAYER.PANEL.STEM },
    { id: "grille", stem: LAYER.GRILLE.STEM },
  ].filter((layer) => typeof layer === "object");

  return (
    <div
      className={cn("explode-stage isolate", className)}
      data-testid="hero-stage"
    >
      <div
        aria-hidden="true"
        className="explode-glow explode-run pointer-events-none absolute inset-0 -z-10"
      />
      {/* One scene, so the closed amplifier can start low and to the right. */}
      <div className="explode-scene explode-run">
        {/* The rest of the bench, close behind the closed amplifier. Above the
            fold, and one of them can be the page's largest paint: eager. */}
        {HERO.PEERS.map((peer) => (
          <div
            className="explode-peer explode-run"
            data-peer=""
            key={peer.stem}
            style={{
              "--dx": peer.dx,
              "--dy": peer.dy,
              "--turn": `${peer.turn}deg`,
              "--w": peer.width,
              aspectRatio: shape(peer.group, publishedStem(peer)),
            }}
          >
            <MediaImage
              alt=""
              className="size-full"
              cutout
              eager
              group={peer.group}
              sizes={BIT_SIZES}
              stem={publishedStem(peer)}
            />
          </div>
        ))}
        {BITS.map((bit) => {
          const { lag, stem, turn, u, v, width } = bit;
          const half = halfBox(stem, turn);
          return (
            <div
              className="explode-bit explode-run"
              data-bit=""
              data-front={"front" in bit || undefined}
              key={stem}
              style={{
                "--half-x": half.x,
                "--half-y": half.y,
                "--lag": lag,
                "--turn": `${turn}deg`,
                "--u": u,
                "--v": v,
                "--w": width,
                aspectRatio: shape(GROUP, stem),
              }}
            >
              <MediaImage
                alt=""
                className="size-full"
                cutout
                group={GROUP}
                sizes={BIT_SIZES}
                stem={stem}
              />
            </div>
          );
        })}
        <div className="explode-box">
          <div
            className="explode-layer-head explode-run relative"
            data-part="head"
            style={{ aspectRatio: shape(GROUP, LAYER.HEAD.STEM) }}
          >
            <MediaImage
              alt={t("head.alt")}
              className="size-full"
              cutout
              group={GROUP}
              lcp
              sizes={SIZES}
              stem={LAYER.HEAD.STEM}
            />
          </div>
          {layers.map(({ id, stem }) => (
            <div
              className={cn("explode-solid explode-run", `explode-layer-${id}`)}
              data-part={id}
              key={id}
            >
              <MediaImage
                alt=""
                className="explode-tilt explode-run size-full"
                cutout
                group={GROUP}
                sizes={SIZES}
                stem={stem}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
