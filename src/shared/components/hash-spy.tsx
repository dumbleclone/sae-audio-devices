"use client";

import { useEffect } from "react";
import { ANCHOR } from "@/shared/constants/anchor";
import { notifyHashChange } from "@/shared/hooks/use-location-hash";

/** How far down the screen a heading must come to be the one being read. */
const READING_LINE = 0.25;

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
  const { scrollHeight } = document.documentElement;
  const atEnd =
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= scrollHeight - 1;

  // The last headings cannot reach the line: at the end, the one asked for
  // stays while it is on screen, else the last one.
  if (atEnd) {
    const asked = anchors.find(
      (each) => `#${each.id}` === window.location.hash
    );
    return asked && asked.getBoundingClientRect().top >= 0
      ? asked
      : anchors.at(-1);
  }

  return anchors.findLast(
    (each) =>
      each.getBoundingClientRect().top <= window.innerHeight * READING_LINE
  );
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

    window.addEventListener("scroll", onScroll, { passive: true });
    // A visitor who scrolled before this ran (a slow script, a restored
    // position) fired no event it heard: read where the page already is. At
    // the top nothing has been read, and the hash that brought them stays.
    if (window.scrollY > 0) {
      onScroll();
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
};
