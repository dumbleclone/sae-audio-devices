"use client";

import {
  IconCaretLeftFilled,
  IconCaretRightFilled,
  IconXFilled,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { createFocusTrap } from "focus-trap";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import YetAnotherLightbox, {
  type Slide,
  useController,
  useNavigationState,
} from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { LIGHTBOX } from "@/shared/constants/lightbox";
import { cn } from "@/shared/utils/cn";

/**
 * The library has no focus trap: this keeps Tab and Shift+Tab inside its
 * dialog. Escape stays the library's.
 */
const TrapFocus = () => {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const dialog = marker.current?.closest('[role="dialog"]');
    if (!(dialog instanceof HTMLElement)) {
      return;
    }
    const trap = createFocusTrap(dialog, {
      allowOutsideClick: true,
      escapeDeactivates: false,
      fallbackFocus: dialog,
      initialFocus: false,
      returnFocusOnDeactivate: false,
    });
    trap.activate();
    return () => {
      trap.deactivate();
    };
  }, []);
  return <span aria-hidden className="hidden" ref={marker} />;
};

/**
 * The element the library draws into. The library makes every sibling of its
 * portal `inert`, by default the whole page with its toasts: a container of
 * its own under `<body>` leaves it no sibling to hide.
 */
const usePortalRoot = () => {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const element = document.createElement("div");
    document.body.append(element);
    setRoot(element);
    return () => element.remove();
  }, []);
  return root;
};

/**
 * One of the preview's red buttons. Its icon alone is named by a tooltip; a
 * `labelled` one writes its name beside the icon from a tablet up.
 */
const Control = ({
  className,
  icon: Icon,
  label,
  labelled = false,
  side,
  ...props
}: ComponentProps<typeof Button> & {
  icon: TablerIcon;
  label: string;
  labelled?: boolean;
  side?: ComponentProps<typeof TooltipContent>["side"];
}) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <Button
          aria-label={label}
          className={cn(
            "pointer-events-auto h-11 min-w-11 gap-2 px-2.5 shadow-md aria-disabled:opacity-50",
            labelled && "md:px-5",
            className
          )}
          // Still focusable at an end: focus stays inside the preview.
          focusableWhenDisabled
          {...props}
        />
      }
    >
      <Icon aria-hidden="true" className="size-6" />
      {labelled ? <span className="max-md:hidden">{label}</span> : null}
    </TooltipTrigger>
    <TooltipContent className={cn(labelled && "md:hidden")} side={side}>
      {label}
    </TooltipContent>
  </Tooltip>
);

/**
 * Previous or next, half way up its edge, from a tablet up: on a phone the
 * swipe does it, as in allonfire.
 */
const Arrow = ({
  direction,
  label,
}: {
  direction: "next" | "prev";
  label: string;
}) => {
  const { next, prev } = useController();
  const { nextDisabled, prevDisabled } = useNavigationState();
  const forward = direction === "next";
  const step = () => (forward ? next() : prev());
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 hidden items-center sm:flex",
        forward ? "right-(--gutter-right)" : "left-(--gutter-left)"
      )}
    >
      <Control
        disabled={forward ? nextDisabled : prevDisabled}
        icon={forward ? IconCaretRightFilled : IconCaretLeftFilled}
        label={label}
        onClick={step}
        side={forward ? "left" : "right"}
      />
    </div>
  );
};

export type LightboxProps = {
  /** Drawn at the top, in the middle: the slide's own words. */
  caption: ReactNode;
  count: number;
  /** The open slide, or `null` while shut. */
  index: number | null;
  labels: { close: string; next: string; previous: string; title: string };
  onIndexChange: (index: number | null) => void;
  renderSlide: (index: number) => ReactNode;
};

/**
 * allonfire's AOFLightbox, without an App's own actions: a full-screen preview
 * that steps through `count` slides with arrows, arrow keys and swipes, and
 * shuts with Close, Escape or a pull.
 */
export const Lightbox = ({
  caption,
  count,
  index,
  labels,
  onIndexChange,
  renderSlide,
}: LightboxProps) => {
  const root = usePortalRoot();
  if (root === null || index === null) {
    return null;
  }
  // One placeholder per slide: `renderSlide` draws them, nothing is fetched.
  const slides = Array.from({ length: count }, (): Slide => ({ src: "" }));
  const close = () => onIndexChange(null);
  return (
    <YetAnotherLightbox
      carousel={LIGHTBOX.CAROUSEL}
      close={close}
      controller={LIGHTBOX.CONTROLLER}
      index={index}
      labels={{
        "{index} of {total}": "{index} / {total}",
        Close: labels.close,
        Lightbox: labels.title,
        Next: labels.next,
        "Photo gallery": labels.title,
        Previous: labels.previous,
      }}
      on={{ view: ({ index: current }) => onIndexChange(current) }}
      open
      portal={{ root }}
      render={{
        buttonNext: () => <Arrow direction="next" label={labels.next} />,
        buttonPrev: () => <Arrow direction="prev" label={labels.previous} />,
        // Two bands of one height, above and below the photo: the caption sits
        // in the middle of one, Close in the middle of the other.
        controls: () => (
          <>
            <TrapFocus />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(env(safe-area-inset-top,0px)+6rem)] items-center justify-center px-(--gutter-left) pt-[env(safe-area-inset-top,0px)] text-center">
              {caption}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[calc(env(safe-area-inset-bottom,0px)+6rem)] items-center justify-center pb-[env(safe-area-inset-bottom,0px)]">
              <Control
                icon={IconXFilled}
                label={labels.close}
                labelled
                onClick={close}
              />
            </div>
          </>
        ),
        // The photo stays clear of both bands and, from a tablet up, of the
        // arrows.
        slide: ({ slide }) => (
          <div className="size-full px-[max(var(--gutter-left),var(--gutter-right))] pt-[calc(env(safe-area-inset-top,0px)+6rem)] pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] sm:px-[calc(max(var(--gutter-left),var(--gutter-right))+3.5rem)]">
            {renderSlide(slides.indexOf(slide))}
          </div>
        ),
      }}
      slides={slides}
      styles={LIGHTBOX.STYLES}
      toolbar={LIGHTBOX.TOOLBAR}
    />
  );
};
