"use client";

import { useEffect } from "react";
import { ANCHOR } from "@/shared/constants/anchor";
import { notifyHashChange } from "@/shared/hooks/use-location-hash";

/** How far down the screen a heading must come to be the one being read. */
const READING_LINE = 0.25;

/**
 * This close to the end counts as the end: Safari can open a page on its last
 * section a few pixels short of it.
 */
const END_SLACK = 48;

/**
 * The section asked for, by the address that opened the page or a press on
 * its link, until the visitor moves. One that cannot come up to the line
 * lands on the page's end, where it would otherwise lose to the last section.
 */
let asked: string | null = null;

const forget = () => {
  asked = null;
};

/** How a visitor starts a scroll of their own. */
const MOVES = ["keydown", "pointerdown", "touchmove", "wheel"] as const;

/**
 * The anchors on the page, top to bottom: `ANCHOR`'s keys are sorted, which is
 * not the page's order.
 */
const anchorsOnPage = () =>
  Object.values(ANCHOR)
    .flatMap((id) => document.getElementById(id) ?? [])
    .toSorted(
      (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top
    );

/** The anchor being read, or none above the first. */
const reading = () => {
  const anchors = anchorsOnPage();
  // The last headings cannot reach the line: at the end, the one asked for is
  // read, or else the last one.
  const atEnd =
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - END_SLACK;
  if (atEnd) {
    return anchors.find((each) => each.id === asked) ?? anchors.at(-1);
  }

  const line = window.innerHeight * READING_LINE;
  return anchors.findLast((each) => {
    // On a short screen a heading opened by its address rests below the line,
    // at its own offset under the header: it is being read there too.
    const resting = Number.parseFloat(getComputedStyle(each).scrollMarginTop);
    return each.getBoundingClientRect().top <= Math.max(line, resting + 1);
  });
};

/**
 * A press on a link to a section of this page scrolls to it here. The hash
 * this spy writes keeps Next's router out, so the router still holds the
 * section it last opened: a second press on that link would find it already
 * there and move nothing. Runs before React's own listeners, so `Link` sees
 * the press handled; a menu's own close still runs.
 */
const onSectionLink = (event: MouseEvent) => {
  const modified =
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey;
  if (event.defaultPrevented || modified) {
    return;
  }
  const link =
    event.target instanceof Element ? event.target.closest("a") : null;
  const samePage =
    link?.hash &&
    !link.target &&
    link.pathname === window.location.pathname &&
    link.search === window.location.search;
  const id = samePage ? decodeURIComponent(link.hash.slice(1)) : "";
  // Only the sections this spy tracks: any other target (the skip link's
  // content) keeps the browser's own jump, which also moves the focus there.
  const section = anchorsOnPage().find((each) => each.id === id);
  if (!section) {
    return;
  }
  event.preventDefault();
  asked = section.id;
  // The scroll that follows writes the hash (`sync`); a page already where
  // the section lands does not scroll, so it is told.
  section.scrollIntoView();
  window.dispatchEvent(new Event("scroll"));
};

/** Keeps the URL's hash on the heading being read, adding no history entry. */
export const HashSpy = () => {
  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      // A page with no anchor keeps whatever hash brought the visitor.
      if (!Object.values(ANCHOR).some((id) => document.getElementById(id))) {
        return;
      }
      const anchor = reading();
      const hash = anchor ? `#${anchor.id}` : "";
      if (hash !== window.location.hash) {
        const { pathname, search } = window.location;
        // Handing Next's own state back keeps its router out of it: a hash
        // written through the router cancels a navigation under way.
        window.history.replaceState(
          window.history.state,
          "",
          `${pathname}${search}${hash}`
        );
        notifyHashChange();
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(sync);
    };

    asked = window.location.hash.slice(1) || null;
    for (const move of MOVES) {
      window.addEventListener(move, forget, { capture: true, passive: true });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onSectionLink, true);
    // A visitor who scrolled before this ran (a slow script, a restored
    // position) fired no event it heard: read where the page already is. At
    // the top nothing has been read, and the hash that brought them stays.
    if (window.scrollY > 0) {
      onScroll();
    }
    return () => {
      for (const move of MOVES) {
        window.removeEventListener(move, forget, { capture: true });
      }
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onSectionLink, true);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
};
