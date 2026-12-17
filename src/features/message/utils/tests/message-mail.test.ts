// @module-tag unit
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { MAIL } from "../../constants/mail";
import { messageMail } from "../message-mail";
import { VALID_MESSAGE } from "./message-fixture";

const LINE_BREAK = /[\r\n]/;
const MESSAGE = { ...VALID_MESSAGE, message: "First line.\nSecond line." };

describe("messageMail", () => {
  it("marks the visitor's subject as the site's", () => {
    expect(messageMail(MESSAGE, "it").subject).toBe(
      `${MAIL.SUBJECT_PREFIX} ${MESSAGE.subject}`
    );
  });

  it("keeps the subject on one line, so no header can be added", () => {
    const { subject } = messageMail(
      { ...MESSAGE, subject: "Hi\r\nBcc: x@y.z" },
      "it"
    );
    expect(subject).not.toMatch(LINE_BREAK);
  });

  it("labels the fields in Italian and names the site's language", () => {
    const { text } = messageMail(MESSAGE, "en");
    expect(text).toContain(`${IT.Contact.mail.name}: ${MESSAGE.name}`);
    expect(text).toContain(`${IT.Contact.mail.email}: ${MESSAGE.email}`);
    expect(text).toContain(
      `${IT.Contact.mail.language}: ${IT.Contact.mail.languages.en}`
    );
    expect(messageMail(MESSAGE, "it").text).toContain(
      `${IT.Contact.mail.language}: ${IT.Contact.mail.languages.it}`
    );
  });

  it("carries the message as written", () => {
    expect(messageMail(MESSAGE, "it").text).toContain(MESSAGE.message);
  });
});
