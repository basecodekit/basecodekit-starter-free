import { z } from "zod";
import { supportEmail } from "@/config/support.config";
import { getCurrentOrgMembership } from "@/db/repo";
import { sendSupportRequestEmail } from "@/lib/email";
import { parseJsonBody } from "@/lib/parse-body";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireSessionUser } from "@/lib/require-session";

const RATE_LIMIT = { windowMs: 60 * 60_000, max: 5 };

const contactBody = z.object({
  subject: z
    .string({ error: "Add a subject." })
    .trim()
    .min(3, "Add a subject.")
    .max(120, "Keep the subject under 120 characters.")
    // One line: it becomes the email's subject header.
    .refine((subject) => !/[\r\n]/.test(subject), "Keep the subject on one line."),
  message: z.string({ error: "Write a message." }).trim().min(10, "Tell us a bit more.").max(5000, "Keep the message under 5,000 characters."),
});

/**
 * Sends a Help page message to the app's support inbox (`SUPPORT_EMAIL`),
 * from any signed-in person, with Reply-To set to them. Their name, email
 * and current org come from the session, never the body. Five an hour.
 *
 * 202 · 400 · 401 · 429 · 503 when `SUPPORT_EMAIL` isn't set
 */
export async function POST(request: Request) {
  const user = await requireSessionUser(request);
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401 });
  const to = supportEmail();
  if (!to) return Response.json({ error: "The contact form isn't set up." }, { status: 503 });
  if (!(await checkRateLimit(`support-contact:${user.id}`, RATE_LIMIT.windowMs, RATE_LIMIT.max))) {
    return Response.json({ error: "You've sent a few messages already. Try again in an hour." }, { status: 429 });
  }

  const parsed = await parseJsonBody(request, contactBody);
  if (!parsed.ok) return parsed.response;

  const membership = await getCurrentOrgMembership(user.id);
  await sendSupportRequestEmail({
    to,
    fromName: user.name || user.email,
    fromEmail: user.email,
    orgName: membership?.organization.name ?? null,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });
  return Response.json({ ok: true }, { status: 202 });
}
