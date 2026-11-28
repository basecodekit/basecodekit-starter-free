"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ALWAYS_SENT, type NotificationSetting, type NotificationTopic } from "@/core/account/notifications";

const consentFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

/** Optional email on or off, saved as soon as a switch flips, plus the mail
 * that's always sent. `PUT /api/account/notifications` only ever changes
 * the caller's own choices. */
export function NotificationsSection({ settings }: { settings: NotificationSetting[] }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(() => Object.fromEntries(settings.map((setting) => [setting.id, setting.enabled])));
  const [pending, setPending] = useState<NotificationTopic | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(topic: NotificationTopic, next: boolean) {
    setError(null);
    setPending(topic);
    setEnabled((current) => ({ ...current, [topic]: next }));
    const response = await fetch("/api/account/notifications", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic, enabled: next }),
    }).catch(() => null);
    setPending(null);
    if (!response?.ok) {
      setEnabled((current) => ({ ...current, [topic]: !next }));
      const body = await response?.json().catch(() => ({}));
      setError(body?.error ?? "Could not save that. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="notifications-heading">
      <div>
        <h2 id="notifications-heading" className="text-base font-semibold">
          Notifications
        </h2>
        <p className="text-sm text-muted-foreground">Choose which optional emails you get.</p>
      </div>

      <ul className="flex flex-col divide-y rounded-md border">
        {settings.map((setting) => {
          const on = enabled[setting.id];
          const id = `notify-${setting.id}`;
          return (
            <li key={setting.id} className="flex items-start justify-between gap-4 p-3 text-sm">
              <div className="min-w-0">
                <label htmlFor={id} className="font-medium text-foreground">
                  {setting.label}
                </label>
                <p className="text-muted-foreground">{setting.description}</p>
                {setting.kind === "marketing" && on && setting.chosenAt && (
                  <p className="mt-1 text-xs text-muted-foreground">You agreed on {consentFormat.format(new Date(setting.chosenAt))}.</p>
                )}
              </div>
              <button
                id={id}
                type="button"
                role="switch"
                aria-checked={on}
                disabled={pending !== null}
                onClick={() => toggle(setting.id, !on)}
                className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition disabled:opacity-60 ${on ? "bg-primary" : "bg-muted-foreground/30"}`}
              >
                <span className={`inline-block size-4 rounded-full bg-background shadow transition ${on ? "translate-x-4.5" : "translate-x-0.5"}`} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="text-sm">
        <h3 className="font-medium text-foreground">Always sent</h3>
        <p className="text-muted-foreground">These come with using your account and can&apos;t be turned off:</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
          {ALWAYS_SENT.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
