/**
 * The Help page (`/help`): where your users find docs, your status page,
 * what changed recently, and a way to reach you.
 *
 * - `docsUrl` / `statusUrl`: leave `null` to hide the link.
 * - Contact form messages go to `SUPPORT_EMAIL` (env), with Reply-To set to
 *   the person who wrote, so you answer from your own inbox. Unset, the form
 *   is hidden.
 * - `whatsNew`: newest first. Shown on the Help page; edit it when you ship.
 */
export interface WhatsNewEntry {
  /** YYYY-MM-DD */
  date: string;
  title: string;
  body: string;
}

export interface SupportConfig {
  docsUrl: string | null;
  statusUrl: string | null;
  whatsNew: WhatsNewEntry[];
}

export const supportConfig: SupportConfig = {
  docsUrl: null,
  statusUrl: null,
  whatsNew: [
    {
      date: "2026-11-26",
      title: "A Help page",
      body: "Find the docs, see what's new, and send us a message without leaving the app.",
    },
  ],
};

/** Where contact form messages go, or `null` when the form is off. */
export function supportEmail(env: NodeJS.ProcessEnv = process.env): string | null {
  return env.SUPPORT_EMAIL?.trim() || null;
}
