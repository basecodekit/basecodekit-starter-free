import { render } from "@react-email/components";
import nodemailer, { type Transporter } from "nodemailer";
import type { ReactElement } from "react";
import { Resend } from "resend";

/**
 * Where the app's email goes out: one interface, one adapter per provider.
 * `src/lib/email.ts` builds each message from its
 * React Email template and calls `sendEmail`; nothing else knows which
 * provider is configured.
 *
 * Picking one (`EMAIL_PROVIDER`):
 * - `resend` — `RESEND_API_KEY`.
 * - `smtp` — any mail server or provider that speaks SMTP: `SMTP_HOST`,
 *   `SMTP_PORT` (587 by default; 465 means TLS from the start),
 *   `SMTP_USER`, `SMTP_PASSWORD`.
 * - unset — `smtp` when `SMTP_HOST` is set, else `resend`.
 *
 * Either way the sender is `EMAIL_FROM`.
 */

export interface EmailMessage {
  from: string;
  to: string | string[];
  subject: string;
  react: ReactElement;
  /** Where replies go, when not to `from` (a support request: the person who sent it). */
  replyTo?: string;
}

export interface EmailAdapter {
  readonly name: EmailProviderName;
  /** Throws when the provider refuses the message. */
  send(message: EmailMessage): Promise<void>;
}

export type EmailProviderName = "resend" | "smtp";

type Env = Record<string, string | undefined>;

/** Resend takes the React element and renders it itself. */
export class ResendEmailAdapter implements EmailAdapter {
  readonly name = "resend" as const;
  constructor(private readonly client: Pick<Resend, "emails"> = new Resend(process.env.RESEND_API_KEY)) {}

  async send(message: EmailMessage): Promise<void> {
    const { error } = await this.client.emails.send(message);
    if (error) throw new Error(error.message);
  }
}

/** SMTP gets the rendered HTML plus a plain-text part, so mail clients that
 * don't show HTML (and spam filters that want both) get readable text. */
export class SmtpEmailAdapter implements EmailAdapter {
  readonly name = "smtp" as const;
  constructor(private readonly transport: Pick<Transporter, "sendMail"> = smtpTransportFromEnv()) {}

  async send(message: EmailMessage): Promise<void> {
    const [html, text] = await Promise.all([render(message.react), render(message.react, { plainText: true })]);
    await this.transport.sendMail({ from: message.from, to: message.to, replyTo: message.replyTo, subject: message.subject, html, text });
  }
}

export function smtpTransportFromEnv(env: Env = process.env): Transporter {
  if (!env.SMTP_HOST) throw new Error("SMTP_HOST is not set, so email can't be sent over SMTP.");
  const port = Number(env.SMTP_PORT || 587);
  const secure = port === 465;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    // 465 is TLS from the first byte; other ports upgrade with STARTTLS.
    secure,
    // STARTTLS is required, not just tried: otherwise anyone on the network
    // path can strip it and read the password and sign-in links. Only a local
    // test server (MailHog, Mailpit) should set SMTP_ALLOW_PLAINTEXT.
    requireTLS: !secure && env.SMTP_ALLOW_PLAINTEXT !== "true",
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD ?? "" } : undefined,
  });
}

/** `EMAIL_PROVIDER`, or the provider the other variables point at. */
export function emailProviderName(env: Env = process.env): EmailProviderName {
  const named = env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (named === "resend" || named === "smtp") return named;
  if (named) throw new Error(`EMAIL_PROVIDER must be "resend" or "smtp", got "${env.EMAIL_PROVIDER}".`);
  return env.SMTP_HOST ? "smtp" : "resend";
}

let adapter: EmailAdapter | undefined;

function getEmailAdapter(): EmailAdapter {
  adapter ??= emailProviderName() === "smtp" ? new SmtpEmailAdapter() : new ResendEmailAdapter();
  return adapter;
}

/** Sends through the configured provider. */
export async function sendEmail(message: EmailMessage): Promise<void> {
  await getEmailAdapter().send(message);
}

/** The sender for every message. */
export function emailFrom(): string {
  return process.env.EMAIL_FROM ?? "onboarding@resend.dev";
}
