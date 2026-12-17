import { getCloudflareContext } from "@opennextjs/cloudflare";
import { deliverMessage } from "@/features/message/utils/deliver-message";
import { HTTP } from "@/shared/constants/http";

/**
 * Takes the Message form's post. It runs in the Worker, where the bot check's
 * secret and the `EMAIL` binding live. Another site's page is refused; a
 * browser too old to say where a request comes from is left to the bot check.
 * A post with no form in it is refused too: the form always sends one.
 */
export const POST = async (request: Request) => {
  const site = request.headers.get(HTTP.HEADER.SEC_FETCH_SITE);
  if (site !== null && site !== HTTP.VALUE.SAME_ORIGIN) {
    return new Response(null, { status: HTTP.STATUS.FORBIDDEN });
  }
  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return new Response(null, { status: HTTP.STATUS.BAD_REQUEST });
  }
  return Response.json(
    await deliverMessage(formData, {
      // Spread into a plain object, which reads as a record.
      env: { ...getCloudflareContext().env },
      fetch,
    })
  );
};
