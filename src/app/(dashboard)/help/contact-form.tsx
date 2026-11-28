"use client";

import { useState } from "react";

const input = "w-full rounded-md border border-input bg-background/40 px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Sends a message to the app's support inbox; replies come to the
 * signed-in person's email. `readOnly` (the preview) doesn't send. */
export function ContactForm({ readOnly = false }: { readOnly?: boolean }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<{ error: boolean; text: string } | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (readOnly) return;
    setPending(true);
    setStatus(null);
    const response = await fetch("/api/support/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subject, message }),
    }).catch(() => null);
    setPending(false);
    if (!response?.ok) {
      const body = await response?.json().catch(() => ({}));
      setStatus({ error: true, text: body?.error ?? "Something went wrong. Try again." });
      return;
    }
    setSubject("");
    setMessage("");
    setStatus({ error: false, text: "Sent. We'll reply to your email." });
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-3 text-sm">
      <label className="flex flex-col gap-1">
        <span className="font-medium">Subject</span>
        <input className={`${input} h-9`} value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={120} required />
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-medium">Message</span>
        <textarea className={`${input} min-h-32 py-2`} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={5000} required />
      </label>
      <button
        type="submit"
        className="inline-flex h-9 items-center justify-center self-start rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
        disabled={pending || subject.trim().length < 3 || message.trim().length < 10}
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      {status && (
        <p role={status.error ? "alert" : "status"} className={status.error ? "text-destructive" : "text-muted-foreground"}>
          {status.text}
        </p>
      )}
    </form>
  );
}
