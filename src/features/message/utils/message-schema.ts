import { z } from "zod";
import { MESSAGE } from "../constants/message";

const { ERROR, LIMIT } = MESSAGE;

/** A posted form carries each line break as CRLF: counted as the one typed. */
const CRLF = /\r\n/g;

/** A field that must hold more than spaces, `max` characters at most. */
const text = (max: number) =>
  z
    .string({ error: ERROR.REQUIRED })
    .overwrite((value) => value.replace(CRLF, "\n"))
    .trim()
    .min(1, ERROR.REQUIRED)
    .max(max, ERROR.TOO_LONG);

/**
 * What a visitor sends Sergio. The form and the server parse with it,
 * so both refuse the same; each error is a key under `Contact.form.errors`.
 */
export const messageSchema = z.object({
  email: z
    .string({ error: ERROR.REQUIRED })
    .trim()
    .min(1, ERROR.REQUIRED)
    .pipe(z.email(ERROR.EMAIL)),
  message: text(LIMIT.MESSAGE.MAX).min(LIMIT.MESSAGE.MIN, ERROR.TOO_SHORT),
  name: text(LIMIT.NAME.MAX),
  subject: text(LIMIT.SUBJECT.MAX),
});

export type Message = z.infer<typeof messageSchema>;

/** Each invalid field's first error. */
export const firstErrors = (error: z.ZodError<Message>) =>
  Object.fromEntries(
    Object.entries(z.flattenError(error).fieldErrors).map(([field, errors]) => [
      field,
      errors?.[0],
    ])
  );

const { STATUS } = MESSAGE;

/** What the form learns of a send: never more than its outcome, or `idle` before the first try. */
export const sendStateSchema = z.discriminatedUnion("status", [
  z.object({ status: z.enum([STATUS.FAILED, STATUS.IDLE, STATUS.SENT]) }),
  z.object({
    /** Each invalid field's first error, a key under `Contact.form.errors`. */
    errors: z.partialRecord(messageSchema.keyof(), z.string()),
    status: z.literal(STATUS.INVALID),
  }),
]);

export type SendState = z.infer<typeof sendStateSchema>;
