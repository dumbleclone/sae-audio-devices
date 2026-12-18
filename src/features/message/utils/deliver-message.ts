import { z } from "zod";
import { languageOf } from "@/features/i18n/routing";
import { MAIL } from "../constants/mail";
import { MESSAGE } from "../constants/message";
import { messageMail } from "./message-mail";
import { firstErrors, messageSchema, type SendState } from "./message-schema";

const { FIELD, STATUS } = MESSAGE;

/** The Worker's `send_email` binding, as much of it as a Message needs. */
type Mailer = {
  send: (mail: {
    from: string;
    replyTo: string;
    subject: string;
    text: string;
    to: string;
  }) => Promise<unknown>;
};

const isMailer = (value: unknown): value is Mailer =>
  typeof value === "object" &&
  value !== null &&
  "send" in value &&
  typeof value.send === "function";

const secretSchema = z.string().min(1);

const addressSchema = z.email();

/** What siteverify answers, as much of it as counts. */
const verdictSchema = z.object({
  "error-codes": z.array(z.string()).default([]),
  success: z.boolean(),
});

const FAILED = { status: STATUS.FAILED } as const;

/** The error's `code`, which the mail binding sets, when there is one. */
const codeOf = (error: unknown) =>
  error instanceof Error && "code" in error ? error.code : undefined;

/** Whether the bot check (Turnstile) passed this form's token. */
const botCheckPassed = async (
  secret: string,
  token: FormDataEntryValue | null,
  fetcher: typeof fetch
) => {
  let answer: unknown;
  try {
    const response = await fetcher(MESSAGE.BOT_CHECK.VERIFY_URL, {
      body: new URLSearchParams({
        response: typeof token === "string" ? token : "",
        secret,
      }),
      method: "POST",
      signal: AbortSignal.timeout(MESSAGE.BOT_CHECK.TIMEOUT.VERIFY_MS),
    });
    answer = await response.json();
  } catch (error) {
    console.error("message: the bot check could not be asked", error);
    return false;
  }
  const verdict = verdictSchema.safeParse(answer);
  if (!verdict.success) {
    console.error("message: the bot check answered", verdict.error);
    return false;
  }
  if (!verdict.data.success) {
    // The codes tell a bot from a wrong secret, which would refuse everyone.
    console.error(
      "message: the bot check refused",
      verdict.data["error-codes"]
    );
  }
  return verdict.data.success;
};

/**
 * Sends a Message to Sergio from the form's `FormData`: checks its fields,
 * the trap and the bot check, then mails it through the Worker's `EMAIL`
 * binding. Nothing is kept. Every failure is reported here; the visitor only
 * learns it failed.
 */
export const deliverMessage = async (
  formData: FormData,
  context: { env: Record<string, unknown>; fetch: typeof fetch }
): Promise<SendState> => {
  // Only a bot fills the hidden field: it is told it succeeded.
  if (formData.get(FIELD.TRAP)) {
    return { status: STATUS.SENT };
  }
  const parsed = messageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: firstErrors(parsed.error), status: STATUS.INVALID };
  }
  const secret = secretSchema.safeParse(context.env.BOT_CHECK_SECRET_KEY);
  if (!secret.success) {
    console.error("message: BOT_CHECK_SECRET_KEY is not set");
    return FAILED;
  }
  const passed = await botCheckPassed(
    secret.data,
    formData.get(FIELD.BOT_CHECK),
    context.fetch
  );
  if (!passed) {
    return FAILED;
  }
  const mailer = context.env.EMAIL;
  if (!isMailer(mailer)) {
    console.error("message: the EMAIL binding is missing");
    return FAILED;
  }
  // Each Worker's own: Sergio's on prod, the builder's on test.
  const to = addressSchema.safeParse(context.env.MAIL_TO);
  if (!to.success) {
    console.error("message: MAIL_TO is not set");
    return FAILED;
  }
  try {
    await mailer.send({
      from: MAIL.FROM,
      replyTo: parsed.data.email,
      to: to.data,
      // The post has no locale in its address: the form sends the page's.
      ...messageMail(
        parsed.data,
        languageOf(String(formData.get(FIELD.LOCALE)))
      ),
    });
  } catch (error) {
    console.error("message: sending failed", codeOf(error), error);
    return FAILED;
  }
  return { status: STATUS.SENT };
};
