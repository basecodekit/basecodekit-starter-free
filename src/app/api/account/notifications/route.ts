import { z } from "zod";
import { isNotificationTopic } from "@/core/account/notifications";
import { setNotificationPreference } from "@/db/repo";
import { parseJsonBody } from "@/lib/parse-body";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireSessionUser } from "@/lib/require-session";

const RATE_LIMIT = { windowMs: 60_000, max: 30 };

const body = z.object({
  topic: z.string().refine(isNotificationTopic, "Unknown notification topic."),
  enabled: z.boolean({ error: "enabled must be true or false." }),
});

/**
 * Turns one kind of optional email on or off for the caller. Body:
 * `{ topic, enabled }`. Only ever the caller's own choice: the user comes
 * from the session, never the body. Turning on a marketing topic is the
 * consent; the stored row's time records when it was given.
 *
 * 204 saved · 400 · 401 · 429
 */
export async function PUT(request: Request) {
  const user = await requireSessionUser(request);
  if (!user) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }
  if (!(await checkRateLimit(`account-notifications:${user.id}`, RATE_LIMIT.windowMs, RATE_LIMIT.max))) {
    return Response.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const parsed = await parseJsonBody(request, body);
  if (!parsed.ok) return parsed.response;

  await setNotificationPreference(user.id, parsed.data.topic, parsed.data.enabled);
  return new Response(null, { status: 204 });
}
