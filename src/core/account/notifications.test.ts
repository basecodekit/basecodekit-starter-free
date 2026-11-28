import { describe, expect, it } from "vitest";
import { isNotificationTopic, NOTIFICATION_TOPICS, resolveNotificationSettings } from "./notifications";

const setting = (topic: string, stored: Parameters<typeof resolveNotificationSettings>[0]) =>
  resolveNotificationSettings(stored).find((row) => row.id === topic);

describe("resolveNotificationSettings", () => {
  it("keeps marketing off until the person opts in", () => {
    for (const topic of NOTIFICATION_TOPICS.filter((topic) => topic.kind === "marketing")) {
      expect(topic.defaultEnabled).toBe(false);
    }
    expect(setting("product-updates", [])).toMatchObject({ enabled: false, chosenAt: null });
  });

  it("uses the stored choice and when it was made", () => {
    const stored = [{ topic: "product-updates", enabled: true, updatedAt: "2026-11-25T10:00:00.000Z" }];
    expect(setting("product-updates", stored)).toMatchObject({ enabled: true, chosenAt: "2026-11-25T10:00:00.000Z" });
  });


  it("ignores topics it doesn't know", () => {
    const settings = resolveNotificationSettings([{ topic: "retired-topic", enabled: true, updatedAt: "2026-11-25T10:00:00.000Z" }]);
    expect(settings.map((row) => row.id)).toEqual(NOTIFICATION_TOPICS.map((topic) => topic.id));
    expect(isNotificationTopic("retired-topic")).toBe(false);
  });
});
