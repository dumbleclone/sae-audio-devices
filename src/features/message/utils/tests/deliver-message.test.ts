// @module-tag unit
import { MAIL } from "../../constants/mail";
import { MESSAGE } from "../../constants/message";
import { deliverMessage } from "../deliver-message";
import { messageMail } from "../message-mail";
import { VALID_MESSAGE as VALID } from "./message-fixture";

const SECRET = "secret";
const TO = "sergio@example.com";
const TOKEN = "token";

const formData = (fields: Record<string, string> = {}) => {
  const data = new FormData();
  for (const [name, value] of Object.entries({
    ...VALID,
    [MESSAGE.FIELD.BOT_CHECK]: TOKEN,
    [MESSAGE.FIELD.LOCALE]: "en",
    ...fields,
  })) {
    data.append(name, value);
  }
  return data;
};

/** A `fetch` that answers siteverify with `body`. */
const verifier = (body: unknown) =>
  vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(typeof body === "string" ? body : JSON.stringify(body))
    )
  );

const setup = ({
  env,
  verified = { success: true },
}: {
  env?: Record<string, unknown>;
  verified?: unknown;
} = {}) => {
  const send = vi.fn(() => Promise.resolve({ messageId: "id" }));
  const fetch = verifier(verified);
  return {
    context: {
      env: env ?? {
        BOT_CHECK_SECRET_KEY: SECRET,
        EMAIL: { send },
        MAIL_TO: TO,
      },
      fetch,
    },
    fetch,
    send,
  };
};

let report: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  report = vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => report.mockRestore());

describe("deliverMessage", () => {
  it("answers invalid fields with their errors, asking no one", async () => {
    const { context, fetch, send } = setup();
    const state = await deliverMessage(
      formData({ email: "a@b", name: " " }),
      context
    );
    expect(state).toEqual({
      errors: { email: MESSAGE.ERROR.EMAIL, name: MESSAGE.ERROR.REQUIRED },
      status: MESSAGE.STATUS.INVALID,
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("tells a bot that filled the trap it was sent, sending nothing", async () => {
    const { context, send } = setup();
    const state = await deliverMessage(
      formData({ [MESSAGE.FIELD.TRAP]: "https://spam.example" }),
      context
    );
    expect(state).toEqual({ status: MESSAGE.STATUS.SENT });
    expect(send).not.toHaveBeenCalled();
  });

  it("asks the bot check with the secret and the token", async () => {
    const { context, fetch } = setup();
    await deliverMessage(formData(), context);
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe(MESSAGE.BOT_CHECK.VERIFY_URL);
    const body = new URLSearchParams(String(init?.body));
    expect(body.get("secret")).toBe(SECRET);
    expect(body.get("response")).toBe(TOKEN);
  });

  it("fails, sending nothing, when the bot check refuses", async () => {
    const { context, send } = setup({ verified: { success: false } });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("reports why the bot check refused", async () => {
    const code = "invalid-input-secret";
    const { context } = setup({
      verified: { "error-codes": [code], success: false },
    });
    await deliverMessage(formData(), context);
    expect(String(report.mock.calls.flat())).toContain(code);
  });

  it.each([
    ["an unknown shape", {}],
    ["no JSON", "<html>"],
  ])("fails and reports when the bot check answers %s", async (_, body) => {
    const { context, send } = setup({ verified: body });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(send).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalled();
  });

  it("fails and reports when the bot check cannot be reached", async () => {
    const { context, send } = setup();
    const offline = vi.fn<typeof fetch>(() =>
      Promise.reject(new TypeError("fetch failed"))
    );
    expect(
      await deliverMessage(formData(), { ...context, fetch: offline })
    ).toEqual({ status: MESSAGE.STATUS.FAILED });
    expect(send).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalled();
  });

  it("fails and reports when the bot check takes too long", async () => {
    const deadline = new AbortController();
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(deadline.signal);
    const { context, send } = setup();
    // Answers only by being aborted; asked with no signal, it would pass.
    const slow = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((resolve, reject) => {
          const signal = init?.signal;
          if (!signal) {
            resolve(Response.json({ success: true }));
            return;
          }
          signal.addEventListener("abort", () => reject(signal.reason));
          deadline.abort();
        })
    );
    const state = await deliverMessage(formData(), { ...context, fetch: slow });
    expect(timeout).toHaveBeenCalledWith(MESSAGE.BOT_CHECK.TIMEOUT.VERIFY_MS);
    timeout.mockRestore();
    expect(state).toEqual({ status: MESSAGE.STATUS.FAILED });
    expect(send).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalled();
  });
});

describe("deliverMessage, missing what the Worker holds", () => {
  it("fails and reports without the bot check's secret", async () => {
    const { context, send } = setup({ env: { EMAIL: { send: vi.fn() } } });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(send).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalled();
  });

  it("fails and reports without the mail binding", async () => {
    const { context } = setup({
      env: { BOT_CHECK_SECRET_KEY: SECRET, MAIL_TO: TO },
    });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(report).toHaveBeenCalled();
  });

  it("fails and reports without an address to mail, sending nothing", async () => {
    const send = vi.fn();
    const { context } = setup({
      env: { BOT_CHECK_SECRET_KEY: SECRET, EMAIL: { send } },
    });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(send).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalled();
  });

  it("fails and reports the code when sending throws", async () => {
    const code = "E_SENDER_DOMAIN_NOT_AVAILABLE";
    const send = vi.fn(() =>
      Promise.reject(Object.assign(new Error("x"), { code }))
    );
    const { context } = setup({
      env: { BOT_CHECK_SECRET_KEY: SECRET, EMAIL: { send }, MAIL_TO: TO },
    });
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.FAILED,
    });
    expect(String(report.mock.calls.flat())).toContain(code);
  });
});

describe("deliverMessage's mail", () => {
  it("names Italian in the mail when the language sent is not the site's", async () => {
    const { context, send } = setup();
    await deliverMessage(formData({ [MESSAGE.FIELD.LOCALE]: "xx" }), context);
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining(messageMail(VALID, "it"))
    );
  });

  it("mails Sergio once, the visitor as the one to answer", async () => {
    const { context, send } = setup();
    expect(await deliverMessage(formData(), context)).toEqual({
      status: MESSAGE.STATUS.SENT,
    });
    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith({
      from: MAIL.FROM,
      replyTo: VALID.email,
      to: TO,
      ...messageMail(VALID, "en"),
    });
  });
});
