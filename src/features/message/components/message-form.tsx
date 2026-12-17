"use client";

import {
  IconMail,
  IconSendFilled,
  IconTag,
  IconUser,
} from "@tabler/icons-react";
import { useLocale, useTranslations } from "next-intl";
import {
  type SubmitEvent,
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { ROUTE } from "@/features/i18n/constants/route";
import { Link } from "@/features/i18n/navigation";
import { MESSAGE } from "../constants/message";
import { useMessageForm } from "../utils/form";
import { messageSchema, type SendState } from "../utils/message-schema";
import { sendMessage } from "../utils/send-message";
import { useBotCheck } from "./bot-check";
import { SubmitButton } from "./submit-button";

const { FIELD, LIMIT, STATUS } = MESSAGE;

const IDLE: SendState = { status: STATUS.IDLE };

const EMPTY = { email: "", message: "", name: "", subject: "" };

/** Nothing to listen to: the page is hydrated once, for good. */
const subscribe = () => () => undefined;

/** Whether the fields pass now; if not, the first wrong one takes the focus. */
const passes = async (
  form: { handleSubmit: () => Promise<void>; state: { isValid: boolean } },
  element: HTMLFormElement
) => {
  await form.handleSubmit();
  if (!form.state.isValid) {
    element.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }
  return form.state.isValid;
};

type MessageFormProps = {
  /** What sends the Message: `sendMessage`, unless a test stands in. */
  action?: (previous: SendState, formData: FormData) => Promise<SendState>;
  /** The bot check's public key. */
  siteKey: string;
};

/** What the data is for, and the page that says more. */
const PrivacyLine = () => {
  const t = useTranslations("Contact.form");
  return (
    <p className="text-center text-muted-foreground text-sm md:text-left">
      {t("privacy")}{" "}
      <Link
        className="underline underline-offset-4 hover:text-foreground"
        href={ROUTE.PRIVACY.PATH}
      >
        {t("privacyLink")}
      </Link>
    </p>
  );
};

/** Why Send is grey, for a visitor whose browser runs no scripts. */
const NoScriptLine = () => {
  const t = useTranslations("Contact.form");
  return (
    <noscript>
      <p className="mt-2 text-center text-muted-foreground text-sm md:text-left">
        {t("noScript")}
      </p>
    </noscript>
  );
};

/**
 * The form on Home's Contact that sends Sergio a Message (allonfire's ADR
 * 0017 forms): TanStack Form checks the fields, then the form's own
 * `FormData` is posted through `useActionState`, in a
 * transition, and a toast says how it went. Send waits for hydration: only
 * JavaScript can get the bot check's token.
 */
export const MessageForm = ({
  action = sendMessage,
  siteKey,
}: MessageFormProps) => {
  const t = useTranslations("Contact.form");
  const locale = useLocale();
  const hydrated = useSyncExternalStore<boolean>(
    subscribe,
    () => true,
    () => false
  );
  // A send that gets no answer (offline, a 5xx, a deploy since the page
  // loaded) rejects: left to React, the error page would replace the form and
  // what was typed in it.
  const send = useCallback(
    async (previous: SendState, formData: FormData): Promise<SendState> => {
      try {
        return await action(previous, formData);
      } catch (error) {
        console.error("message: the send got no answer", error);
        return { status: STATUS.FAILED };
      }
    },
    [action]
  );
  const [state, formAction, pending] = useActionState(send, IDLE);
  const formRef = useRef<HTMLFormElement>(null);
  const botCheck = useBotCheck(formRef, siteKey);
  // A send that waits for the bot check's token is already under way.
  const [checking, setChecking] = useState(false);
  const sending = pending || checking;
  const form = useMessageForm({
    defaultValues: EMPTY,
    validators: { onSubmit: messageSchema },
  });

  // allonfire's useToastThenList: the action's answer raises the toast.
  const announce = useEffectEvent((answer: SendState) => {
    if (answer.status === STATUS.SENT) {
      toast.success(t("sent"));
      form.reset();
    } else if (answer.status === STATUS.FAILED) {
      toast.error(t("failed"));
    } else {
      return;
    }
    botCheck.spent();
  });
  useEffect(() => announce(state), [state]);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // React clears currentTarget once the handler returns.
    const element = event.currentTarget;
    const post = async () => {
      if (!(await passes(form, element))) {
        return;
      }
      setChecking(true);
      const token = await botCheck.token();
      if (token === null) {
        return;
      }
      setChecking(false);
      // What was edited during the wait is what is sent, so it is checked again.
      if (!(await passes(form, element))) {
        return;
      }
      const data = new FormData(element);
      data.set(FIELD.BOT_CHECK, token);
      startTransition(() => formAction(data));
    };
    post().catch(reportError);
  };

  const serverErrors = state.status === STATUS.INVALID ? state.errors : {};

  return (
    <form
      action={formAction}
      // From md, who writes on the left, what on the right as tall as the
      // three fields beside it; under them the bot check and the way to send.
      className="grid w-full grid-cols-1 gap-x-8 md:grid-cols-2"
      noValidate
      onSubmit={onSubmit}
      ref={formRef}
    >
      <div className="md:col-start-1">
        <form.AppField name={FIELD.NAME}>
          {(field) => (
            <field.TextField
              autoComplete="name"
              icon={<IconUser />}
              label={t("name")}
              maxLength={LIMIT.NAME.MAX}
              serverError={serverErrors.name}
            />
          )}
        </form.AppField>
      </div>
      <div className="md:col-start-1">
        <form.AppField name={FIELD.EMAIL}>
          {(field) => (
            <field.TextField
              autoComplete="email"
              icon={<IconMail />}
              label={t("email")}
              serverError={serverErrors.email}
              type="email"
            />
          )}
        </form.AppField>
      </div>
      <div className="md:col-start-1">
        <form.AppField name={FIELD.SUBJECT}>
          {(field) => (
            <field.TextField
              autoComplete="off"
              icon={<IconTag />}
              label={t("subject")}
              maxLength={LIMIT.SUBJECT.MAX}
              serverError={serverErrors.subject}
            />
          )}
        </form.AppField>
      </div>
      <div className="flex flex-col md:col-start-2 md:row-span-3 md:row-start-1">
        <form.AppField name={FIELD.MESSAGE}>
          {(field) => (
            <field.TextField
              autoComplete="off"
              label={t("message")}
              maxLength={LIMIT.MESSAGE.MAX}
              multiline
              serverError={serverErrors.message}
            />
          )}
        </form.AppField>
      </div>
      {/* Only a bot fills it: hidden from people and from screen readers. */}
      <input
        aria-hidden="true"
        autoComplete="off"
        className="sr-only"
        name={FIELD.TRAP}
        tabIndex={-1}
      />
      <input name={FIELD.LOCALE} type="hidden" value={locale} />
      {/* The bot check under who writes, the way to send under what. */}
      <div className="mt-1.25 md:col-start-1">{botCheck.widget}</div>
      <div className="mt-1.25 md:col-start-2">
        <PrivacyLine />
        {/* On a phone centered under the full-width fields, half their width. */}
        <SubmitButton
          className="mx-auto mt-2 flex h-11 w-1/2 gap-2 px-5 md:mx-0 md:w-fit"
          disabled={!hydrated}
          pending={sending}
        >
          <IconSendFilled aria-hidden="true" className="size-5" />
          {sending ? t("sending") : t("send")}
        </SubmitButton>
        <NoScriptLine />
      </div>
    </form>
  );
};
