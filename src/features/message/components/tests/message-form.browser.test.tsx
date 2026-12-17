// @module-tag integration
import { NextIntlClientProvider } from "next-intl";
import { toast } from "sonner";
import { render } from "vitest-browser-react";
import { toastWith } from "@/features/feedback/components/tests/toast-with";
import { Toaster } from "@/features/feedback/components/toaster";
import { ROUTE } from "@/features/i18n/constants/route";
import type { Locale } from "@/features/i18n/routing";
import EN from "@/features/i18n/translations/en.json" with { type: "json" };
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { MESSAGE } from "../../constants/message";
import type { SendState } from "../../utils/message-schema";
import {
  FIELD_ORDER,
  VALID_MESSAGE as VALID,
} from "../../utils/tests/message-fixture";
import { MessageForm } from "../message-form";

// The bot check's script is Cloudflare's: never loaded here. The check is
// faked at `window.turnstile`, which the form takes as already loaded.
const TOKEN = "a-token";

type Render = NonNullable<typeof window.turnstile>["render"];

/** A bot check that hands `TOKEN` over when `solve` settles. */
const botCheck = (solve: Promise<unknown> = Promise.resolve()) =>
  vi.stubGlobal("turnstile", {
    remove: () => undefined,
    render: ((_container, { callback }) => {
      solve.then(() => callback(TOKEN), reportError);
      return "widget";
    }) satisfies Render,
    reset: () => undefined,
  });

const SITE_KEY = "1x00000000000000000000AA";

type Action = (previous: SendState, formData: FormData) => Promise<SendState>;

const answering = (state: SendState) =>
  vi.fn<Action>(() => Promise.resolve(state));

const renderForm = async (
  action: Action,
  { locale, messages }: { locale: Locale; messages: typeof IT } = {
    locale: "it",
    messages: IT,
  }
) => {
  const screen = await render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <MessageForm action={action} siteKey={SITE_KEY} />
      <Toaster />
    </NextIntlClientProvider>
  );
  const { form } = messages.Contact;
  const field = (name: keyof typeof VALID) => screen.getByLabelText(form[name]);
  // One field after another: two fills at once fight over the focus.
  const fill = () =>
    FIELD_ORDER.reduce(
      (previous, name) => previous.then(() => field(name).fill(VALID[name])),
      Promise.resolve()
    );
  const send = screen.getByRole("button", { name: form.send });
  return { field, fill, screen, send };
};

beforeEach(() => {
  botCheck();
});

afterEach(() => {
  toast.dismiss();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("MessageForm's bot check", () => {
  it("holds a send until the bot check has its token, then posts it", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    botCheck(promise);
    const action = answering({ status: MESSAGE.STATUS.FAILED });
    const { fill, send } = await renderForm(action);
    await fill();
    const button = send.element();
    await send.click();
    await expect.element(button).toBeDisabled();
    expect(action).not.toHaveBeenCalled();
    resolve();
    await expect.poll(() => action.mock.calls.length).toBe(1);
    expect(action.mock.calls[0]?.[1].get(MESSAGE.FIELD.BOT_CHECK)).toBe(TOKEN);
  });

  it("checks the fields again after the wait, posting nothing emptied during it", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    botCheck(promise);
    const action = answering({ status: MESSAGE.STATUS.SENT });
    const { field, fill, screen, send } = await renderForm(action);
    await fill();
    const button = send.element();
    await send.click();
    await expect.element(button).toBeDisabled();
    await field("name").fill("");
    resolve();
    await expect
      .element(screen.getByText(IT.Contact.form.errors.required))
      .toBeVisible();
    await expect.element(field("name")).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it("loads the bot check again on the next send after its script failed", async () => {
    vi.unstubAllGlobals();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const append = document.head.append.bind(document.head);
    let loads = 0;
    vi.spyOn(document.head, "append").mockImplementation((...nodes) => {
      const [node] = nodes;
      if (
        !(
          node instanceof HTMLScriptElement &&
          node.src === MESSAGE.BOT_CHECK.SCRIPT_URL
        )
      ) {
        append(...nodes);
        return;
      }
      loads += 1;
      const first = loads === 1;
      queueMicrotask(() => {
        if (!first) {
          botCheck();
        }
        node.dispatchEvent(new Event(first ? "error" : "load"));
      });
    });
    const action = answering({ status: MESSAGE.STATUS.SENT });
    const { fill, send } = await renderForm(action);
    await fill();
    expect(loads).toBe(1);
    await send.click();
    await expect.poll(() => action.mock.calls.length).toBe(1);
    expect(loads).toBe(2);
    expect(action.mock.calls[0]?.[1].get(MESSAGE.FIELD.BOT_CHECK)).toBe(TOKEN);
  });
});

describe("MessageForm's bot check widget", () => {
  it("starts a new check after a send on the same widget, removed with the form", async () => {
    const calls: string[] = [];
    let container: HTMLElement | undefined;
    vi.stubGlobal("turnstile", {
      remove: (id: string) => {
        // Turnstile warns when its widget left the page before this call.
        calls.push(`remove ${id} ${container?.isConnected}`);
      },
      render: ((given, { callback }) => {
        container = given;
        calls.push("render");
        queueMicrotask(() => callback(TOKEN));
        return "widget";
      }) satisfies Render,
      reset: (id: string) => calls.push(`reset ${id}`),
    });
    const action = answering({ status: MESSAGE.STATUS.FAILED });
    const { fill, screen, send } = await renderForm(action);
    await fill();
    await send.click();
    await expect.poll(() => calls).toContain("reset widget");
    expect(calls.filter((call) => call === "render")).toHaveLength(1);
    expect(calls.some((call) => call.startsWith("remove"))).toBe(false);
    await screen.unmount();
    expect(calls.at(-1)).toBe("remove widget true");
  });

  it("keeps waiting through an error the bot check retries by itself", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let options: Parameters<Render>[1] | undefined;
    vi.stubGlobal("turnstile", {
      remove: () => undefined,
      render: ((_container, given) => {
        options = given;
        return "widget";
      }) satisfies Render,
      reset: () => undefined,
    });
    const action = answering({ status: MESSAGE.STATUS.SENT });
    const { fill, send } = await renderForm(action);
    await fill();
    await expect.poll(() => options).toBeDefined();
    const button = send.element();
    await send.click();
    await expect.element(button).toBeDisabled();
    options?.["error-callback"]("300030");
    // Long enough for a send that gave up to have reached the action.
    await new Promise((done) => setTimeout(done, 300));
    expect(action).not.toHaveBeenCalled();
    options?.callback(TOKEN);
    await expect.poll(() => action.mock.calls.length).toBe(1);
    expect(action.mock.calls[0]?.[1].get(MESSAGE.FIELD.BOT_CHECK)).toBe(TOKEN);
  });
});

describe("MessageForm", () => {
  it("shows every field's error on an empty send, asking no one", async () => {
    const action = answering({ status: MESSAGE.STATUS.SENT });
    const { field, screen, send } = await renderForm(action);
    await send.click();
    await expect
      .element(screen.getByText(IT.Contact.form.errors.required).nth(3))
      .toBeVisible();
    await expect.element(field("name")).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it("says a Message was sent and empties the form", async () => {
    const { field, fill, send } = await renderForm(
      answering({ status: MESSAGE.STATUS.SENT })
    );
    await fill();
    await send.click();
    await expect.poll(() => toastWith(IT.Contact.form.sent)).toBeDefined();
    await expect.element(field("message")).toHaveValue("");
  });

  it.each<[string, Action]>([
    ["the send fails", answering({ status: MESSAGE.STATUS.FAILED })],
    [
      "the send gets no answer",
      () => Promise.reject(new TypeError("Failed to fetch")),
    ],
  ])(
    "says so in a toast and keeps what was typed when %s",
    async (_, action) => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      const { field, fill, send } = await renderForm(action);
      await fill();
      await send.click();
      await expect.poll(() => toastWith(IT.Contact.form.failed)).toBeDefined();
      await expect.element(field("message")).toHaveValue(VALID.message);
    }
  );

  it("sends once while a send is under way", async () => {
    const { promise, resolve } = Promise.withResolvers<SendState>();
    const action = vi.fn<Action>(() => promise);
    const { fill, send } = await renderForm(action);
    await fill();
    // Its words change while sending: held as the element, not its name.
    const button = send.element();
    await send.click();
    await expect.poll(() => action.mock.calls.length).toBe(1);
    await expect.element(button).toBeDisabled();
    // A keyboard keeps its place.
    expect(document.activeElement).toBe(button);
    // A second press, which a disabled button refuses.
    button.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
    expect(action).toHaveBeenCalledOnce();
    // React holds every later transition until this one ends.
    resolve({ status: MESSAGE.STATUS.IDLE });
    await expect.element(button).toBeEnabled();
  });

  it("speaks English under /en", async () => {
    const { fill, send } = await renderForm(
      answering({ status: MESSAGE.STATUS.FAILED }),
      { locale: "en", messages: EN }
    );
    await fill();
    await send.click();
    await expect.poll(() => toastWith(EN.Contact.form.failed)).toBeDefined();
  });

  it("links its privacy line to the privacy page", async () => {
    const { screen } = await renderForm(
      answering({ status: MESSAGE.STATUS.SENT })
    );
    await expect
      .element(screen.getByRole("link", { name: IT.Contact.form.privacyLink }))
      .toHaveAttribute("href", ROUTE.PRIVACY.PATH);
  });
});
