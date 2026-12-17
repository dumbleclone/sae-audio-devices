import { MESSAGE } from "../constants/message";
import { type SendState, sendStateSchema } from "./message-schema";

/**
 * Posts the form's `FormData` to the site, once, and reads how it ended;
 * rejects when no answer comes. A plain `fetch` and not a Server Action: with
 * `experimental.useOffline` Next replays an action whose request fails, for
 * ever, and a Message must be posted once (docs/adr/0005).
 */
export const sendMessage = async (
  _previous: SendState,
  formData: FormData
): Promise<SendState> => {
  const response = await fetch(MESSAGE.SEND.PATH, {
    body: formData,
    method: "POST",
    signal: AbortSignal.timeout(MESSAGE.SEND.TIMEOUT.ANSWER_MS),
  });
  if (!response.ok) {
    throw new Error(`${MESSAGE.SEND.PATH} answered ${response.status}`);
  }
  return sendStateSchema.parse(await response.json());
};
