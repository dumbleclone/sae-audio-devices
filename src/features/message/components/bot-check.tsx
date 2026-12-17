"use client";

import { useLocale } from "next-intl";
import {
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { MESSAGE } from "../constants/message";

let loading: Promise<void> | null = null;

/**
 * Loads the bot check's script, once for the page. A load that failed is
 * forgotten, so the next call tries again (`next/script` keeps the failure
 * for good).
 */
const loadScript = () => {
  if (window.turnstile) {
    return Promise.resolve();
  }
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = MESSAGE.BOT_CHECK.SCRIPT_URL;
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => {
      script.remove();
      loading = null;
      reject(new Error(`${script.src} did not load`));
    });
    document.head.append(script);
  });
  return loading;
};

/**
 * Cloudflare's bot check (Turnstile) for `form`. Its script loads only once
 * the visitor reached the form (a focus inside it, or a send), so a visit that
 * never writes never calls Cloudflare's check. `widget` goes inside the form
 * and renders on every mount, so it also appears after a navigation inside the
 * site. `token` answers as soon as the check has one, with "" once it cannot
 * get one (the script did not load, or no token came in time), which the
 * server refuses, and with null if the form left the page first. A
 * token is good for one check: `spent` starts a new one on the same widget.
 */
export const useBotCheck = (
  form: RefObject<HTMLFormElement | null>,
  siteKey: string
) => {
  const locale = useLocale();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const widgetId = useRef<string | undefined>(undefined);
  const held = useRef<string>("");
  const interactive = useRef<boolean>(false);
  const waiting = useRef<((token: string | null) => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const answer = useCallback((value: string | null) => {
    held.current = value ?? "";
    clearTimeout(timer.current);
    waiting.current?.(value);
    waiting.current = null;
  }, []);

  const arm = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => answer(""),
      MESSAGE.BOT_CHECK.TIMEOUT.TOKEN_MS
    );
  }, [answer]);

  const load = useCallback(() => {
    loadScript().then(
      () => setReady(true),
      (error: unknown) => {
        console.error("message: the bot check did not load", error);
        answer("");
      }
    );
  }, [answer]);

  useEffect(() => () => answer(null), [answer]);

  useEffect(() => {
    const element = form.current;
    // Focused before hydration: its `focusin` has already gone by.
    if (element?.contains(document.activeElement)) {
      load();
    }
    element?.addEventListener("focusin", load, { once: true });
    return () => element?.removeEventListener("focusin", load);
  }, [form, load]);

  // A layout effect: its cleanup runs while the widget is still on the page.
  // Run after React took it away, Turnstile warns it cannot find the widget,
  // then that there is nothing to remove.
  useLayoutEffect(() => {
    if (!(ready && container && window.turnstile)) {
      return;
    }
    // A challenge the visitor must solve takes as long as they take; once it
    // is over, or broke, a waiting send is on the clock again.
    const resume = () => {
      if (interactive.current && waiting.current) {
        arm();
      }
      interactive.current = false;
    };
    const id = window.turnstile.render(container, {
      "after-interactive-callback": resume,
      "before-interactive-callback": () => {
        interactive.current = true;
        clearTimeout(timer.current);
      },
      callback: answer,
      // Not the end of it: the check retries by itself, within the wait.
      "error-callback": (code) => {
        console.error("message: the bot check failed", code);
        resume();
      },
      "expired-callback": () => {
        held.current = "";
      },
      language: locale,
      sitekey: siteKey,
    });
    widgetId.current = id;
    return () => {
      held.current = "";
      interactive.current = false;
      widgetId.current = undefined;
      if (id) {
        window.turnstile?.remove(id);
      }
    };
  }, [answer, arm, container, locale, ready, siteKey]);

  const token = useCallback(() => {
    if (held.current) {
      return Promise.resolve(held.current);
    }
    return new Promise<string | null>((resolve) => {
      waiting.current = resolve;
      if (!interactive.current) {
        arm();
      }
      load();
    });
  }, [arm, load]);

  // The same widget starts over (Turnstile's `reset`): a new one each time
  // would take the old one off the page under Turnstile.
  const spent = useCallback(() => {
    held.current = "";
    if (widgetId.current) {
      window.turnstile?.reset(widgetId.current);
    }
  }, []);

  // The widget's height (300 × 65), held before it loads: nothing moves when
  // it appears, not even the Send button under a pressing finger.
  const widget = <div className="min-h-16.25" ref={setContainer} />;
  return { spent, token, widget };
};
