import { describe, expect, it } from "vitest";
import { listNotificationPreferences } from "@/db/repo";
import { APP_URL } from "@/lib/env";
import { jsonRequest, signUpAndGetCookie } from "../../org/test-helpers";
import { PUT } from "./route";

const url = `${APP_URL}/api/account/notifications`;
const save = (cookie: string | undefined, body: unknown) => PUT(jsonRequest(url, { method: "PUT", cookie, body }));

describe("PUT /api/account/notifications", () => {
  it("requires a session", async () => {
    expect((await save(undefined, { topic: "product-updates", enabled: true })).status).toBe(401);
  });

  it("rejects unknown topics and non-boolean values", async () => {
    const { cookie } = await signUpAndGetCookie(`notify-${crypto.randomUUID()}@example.com`);
    expect((await save(cookie, { topic: "everything", enabled: true })).status).toBe(400);
    expect((await save(cookie, { topic: "product-updates", enabled: "yes" })).status).toBe(400);
  });

  it("stores the caller's own choice, and changing it replaces the old one", async () => {
    const { cookie, user } = await signUpAndGetCookie(`notify-${crypto.randomUUID()}@example.com`);
    const other = await signUpAndGetCookie(`notify-other-${crypto.randomUUID()}@example.com`);

    expect((await save(cookie, { topic: "product-updates", enabled: true })).status).toBe(204);
    expect((await save(cookie, { topic: "product-updates", enabled: false })).status).toBe(204);

    const stored = await listNotificationPreferences(user.id);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ topic: "product-updates", enabled: false });
    expect(await listNotificationPreferences(other.user.id)).toEqual([]);
  });
});
