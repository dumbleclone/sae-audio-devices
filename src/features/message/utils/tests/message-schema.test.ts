// @module-tag unit
import { MESSAGE } from "../../constants/message";
import { firstErrors, messageSchema } from "../message-schema";
import { VALID_MESSAGE as VALID } from "./message-fixture";

/** The first error each field gets, by its key under `Contact.form.errors`. */
const errorsOf = (input: Record<string, unknown>) => {
  const result = messageSchema.safeParse(input);
  return result.success ? {} : firstErrors(result.error);
};

describe("messageSchema", () => {
  it("parses a valid Message, trimmed", () => {
    expect(
      messageSchema.parse({
        email: ` ${VALID.email} `,
        message: ` ${VALID.message}\n`,
        name: ` ${VALID.name} `,
        subject: ` ${VALID.subject} `,
      })
    ).toEqual(VALID);
  });

  it("counts a posted line break as the one character typed", () => {
    const typed = `${"a\n".repeat(MESSAGE.LIMIT.MESSAGE.MAX / 2 - 1)}ab`;
    expect(
      errorsOf({ ...VALID, message: typed.replaceAll("\n", "\r\n") })
    ).toEqual({});
  });

  it("refuses spaces alone as if the field were empty", () => {
    expect(
      errorsOf({ ...VALID, message: "   ", name: "  ", subject: "\t" })
    ).toEqual({
      message: MESSAGE.ERROR.REQUIRED,
      name: MESSAGE.ERROR.REQUIRED,
      subject: MESSAGE.ERROR.REQUIRED,
    });
  });

  it("calls a missing field required", () => {
    expect(errorsOf({})).toEqual({
      email: MESSAGE.ERROR.REQUIRED,
      message: MESSAGE.ERROR.REQUIRED,
      name: MESSAGE.ERROR.REQUIRED,
      subject: MESSAGE.ERROR.REQUIRED,
    });
  });

  it("refuses an address without a domain", () => {
    expect(errorsOf({ ...VALID, email: "a@b" })).toEqual({
      email: MESSAGE.ERROR.EMAIL,
    });
  });

  it("refuses a name over its limit", () => {
    expect(
      errorsOf({ ...VALID, name: "x".repeat(MESSAGE.LIMIT.NAME.MAX + 1) })
    ).toEqual({ name: MESSAGE.ERROR.TOO_LONG });
  });

  it("refuses a subject over its limit", () => {
    expect(
      errorsOf({
        ...VALID,
        subject: "x".repeat(MESSAGE.LIMIT.SUBJECT.MAX + 1),
      })
    ).toEqual({ subject: MESSAGE.ERROR.TOO_LONG });
  });

  it("refuses a message under its minimum", () => {
    expect(
      errorsOf({
        ...VALID,
        message: "x".repeat(MESSAGE.LIMIT.MESSAGE.MIN - 1),
      })
    ).toEqual({ message: MESSAGE.ERROR.TOO_SHORT });
  });

  it("takes a message at its maximum and refuses one over it", () => {
    const longest = "x".repeat(MESSAGE.LIMIT.MESSAGE.MAX);
    expect(errorsOf({ ...VALID, message: longest })).toEqual({});
    expect(errorsOf({ ...VALID, message: `${longest}x` })).toEqual({
      message: MESSAGE.ERROR.TOO_LONG,
    });
  });
});
