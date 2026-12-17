/**
 * What the bot check's script (Turnstile, `MESSAGE.BOT_CHECK.SCRIPT_URL`)
 * puts on `window`, as much of it as the form calls.
 */
declare global {
  var turnstile:
    | {
        remove: (widgetId: string) => void;
        render: (
          container: HTMLElement,
          options: {
            "after-interactive-callback": () => void;
            "before-interactive-callback": () => void;
            callback: (token: string) => void;
            "error-callback": (code: string) => void;
            "expired-callback": () => void;
            language: string;
            sitekey: string;
          }
        ) => string | undefined;
        reset: (widgetId: string) => void;
      }
    | undefined;
}

export {};
