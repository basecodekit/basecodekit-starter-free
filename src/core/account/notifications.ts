import type { NotificationPreference } from "@/db/models";

/**
 * The optional email a person can turn on or off, and what's always sent.
 * Choices are stored per topic (`notification_preferences`); a topic with
 * no stored choice uses `defaultEnabled`.
 *
 * Two kinds of optional mail, treated differently on purpose:
 * - **alerts** are about the person's own account and on by default;
 * - **marketing** is opt-in (GDPR): off until the person turns it on, and
 *   the stored row's `updatedAt` is when they consented.
 */

export type NotificationTopic =
  | "product-updates";

export interface NotificationTopicSpec {
  id: NotificationTopic;
  label: string;
  description: string;
  kind: "alerts" | "marketing";
  defaultEnabled: boolean;
}

export const NOTIFICATION_TOPICS: readonly NotificationTopicSpec[] = [
  {
    id: "product-updates",
    label: "Product updates",
    description: "New features and occasional news. At most a few times a month.",
    kind: "marketing",
    defaultEnabled: false,
  },
];

/** Mail that's part of using the app: always sent, listed so people know. */
export const ALWAYS_SENT = [
  "Sign-in links and email confirmations",
  "Invitations to join an organization",
  "Approvals when you change your email address",
] as const;

export function isNotificationTopic(value: unknown): value is NotificationTopic {
  return NOTIFICATION_TOPICS.some((topic) => topic.id === value);
}

export interface NotificationSetting extends NotificationTopicSpec {
  enabled: boolean;
  /** When the person last chose, or `null` if they never have. For an
   * enabled marketing topic, when they consented. */
  chosenAt: string | null;
}

/** Every topic with the person's choice, or its default. Stored rows for
 * topics this edition doesn't have are ignored. */
export function resolveNotificationSettings(stored: NotificationPreference[]): NotificationSetting[] {
  const byTopic = new Map(stored.map((row) => [row.topic, row]));
  return NOTIFICATION_TOPICS.map((topic) => {
    const row = byTopic.get(topic.id);
    return { ...topic, enabled: row?.enabled ?? topic.defaultEnabled, chosenAt: row ? new Date(row.updatedAt).toISOString() : null };
  });
}
