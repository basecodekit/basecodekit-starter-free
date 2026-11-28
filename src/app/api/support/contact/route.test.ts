import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/email", () => ({ sendSupportRequestEmail: vi.fn().mockResolvedValue(undefined) }));

import { sendSupportRequestEmail } from "@/lib/email";
import { APP_URL } from "@/lib/env";
import { POST as createOrg } from "../../org/route";
import { jsonRequest, signUpAndGetCookie } from "../../org/test-helpers";
import { POST } from "./route";

const url = `${APP_URL}/api/support/contact`;
const send = (cookie: string | undefined, body: unknown) => POST(jsonRequest(url, { method: "POST", cookie, body }));
const valid = { subject: "Export is slow", message: "The export took two minutes today." };

beforeEach(() => {
  vi.mocked(sendSupportRequestEmail).mockClear();
  vi.stubEnv("SUPPORT_EMAIL", "help@acme.example");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/support/contact", () => {
  it("needs a signed-in person", async () => {
    expect((await send(undefined, valid)).status).toBe(401);
  });

  it("sends the message to the support inbox as the signed-in person, with their org", async () => {
    const { cookie, user } = await signUpAndGetCookie(`help-${crypto.randomUUID()}@example.com`);
    const orgName = `Help Org ${crypto.randomUUID()}`;
    await createOrg(jsonRequest(`${APP_URL}/api/org`, { method: "POST", cookie, body: { name: orgName } }));

    // Who it's from comes from the session, not the body.
    const response = await send(cookie, { ...valid, fromEmail: "ceo@victim.example" });
    expect(response.status).toBe(202);
    expect(sendSupportRequestEmail).toHaveBeenCalledWith({
      to: "help@acme.example",
      fromName: user.name,
      fromEmail: user.email,
      orgName,
      subject: valid.subject,
      message: valid.message,
    });
  });

  it("works without an org", async () => {
    const { cookie } = await signUpAndGetCookie(`help-solo-${crypto.randomUUID()}@example.com`);
    expect((await send(cookie, valid)).status).toBe(202);
    expect(vi.mocked(sendSupportRequestEmail).mock.calls[0][0].orgName).toBeNull();
  });

  it("refuses a subject with a line break, and short or missing fields", async () => {
    const { cookie } = await signUpAndGetCookie(`help-bad-${crypto.randomUUID()}@example.com`);
    for (const body of [{ ...valid, subject: "Hi\r\nBcc: x@example.com" }, { ...valid, message: "short" }, { message: valid.message }]) {
      expect((await send(cookie, body)).status, JSON.stringify(body)).toBe(400);
    }
    expect(sendSupportRequestEmail).not.toHaveBeenCalled();
  });

  it("is off when SUPPORT_EMAIL isn't set", async () => {
    vi.stubEnv("SUPPORT_EMAIL", "");
    const { cookie } = await signUpAndGetCookie(`help-off-${crypto.randomUUID()}@example.com`);
    expect((await send(cookie, valid)).status).toBe(503);
  });

  it("allows five messages an hour per person", async () => {
    const { cookie } = await signUpAndGetCookie(`help-busy-${crypto.randomUUID()}@example.com`);
    for (let i = 0; i < 5; i++) expect((await send(cookie, valid)).status).toBe(202);
    expect((await send(cookie, valid)).status).toBe(429);
  });
});
