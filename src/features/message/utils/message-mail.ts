import { createTranslator } from "next-intl";
import type { Locale } from "@/features/i18n/routing";
import IT from "@/features/i18n/translations/it.json" with { type: "json" };
import { MAIL } from "../constants/mail";
import type { Message } from "./message-schema";

/** Any run of line breaks: a subject holding one could add a mail header. */
const LINE_BREAKS = /[\r\n]+/g;

/**
 * The mail Sergio gets for a Message: plain text, labelled in Italian whatever
 * language the visitor used, which it names.
 */
export const messageMail = (message: Message, locale: Locale) => {
  const t = createTranslator({
    locale: "it",
    messages: IT,
    namespace: "Contact.mail",
  });
  return {
    subject: `${MAIL.SUBJECT_PREFIX} ${message.subject.replace(LINE_BREAKS, " ")}`,
    text: [
      `${t("name")}: ${message.name}`,
      `${t("email")}: ${message.email}`,
      `${t("language")}: ${t(`languages.${locale}`)}`,
      "",
      message.message,
    ].join("\n"),
  };
};
