import nodemailer from "nodemailer";
import { describe, expect, it } from "vitest";
import { brand } from "@/core/brand";
import { MagicLinkEmail } from "@/emails/magic-link";
import { type EmailMessage, ResendEmailAdapter, SmtpEmailAdapter, emailProviderName, smtpTransportFromEnv } from "./mailer";

/** Both adapters against the same magic-link message: each delivers the
 * sender, recipients, subject and the link, and reports a refusal. */

const url = "https://app.example/api/auth/magic-link/verify?token=tok_123";
const message: EmailMessage = {
  from: "Acme <hello@acme.example>",
  to: ["dana@example.com"],
  subject: "Sign in to Acme",
  react: MagicLinkEmail({ url, siteName: "Acme", brand: brand.email }),
};

describe("email adapters", () => {
  it("Resend gets the message as is", async () => {
    const sent: unknown[] = [];
    const adapter = new ResendEmailAdapter({
      emails: { send: async (payload: unknown) => (sent.push(payload), { data: { id: "em_1" }, error: null, headers: null }) },
    } as never);

    await adapter.send(message);

    expect(sent).toEqual([message]);
  });

  it("SMTP gets HTML and plain text rendered from the same template", async () => {
    // nodemailer's JSON transport builds the full message without a server.
    const transport = nodemailer.createTransport({ jsonTransport: true });
    const sent: { from: unknown; to: unknown; subject: string; html: string; text: string }[] = [];
    const adapter = new SmtpEmailAdapter({
      sendMail: async (mail: Parameters<typeof transport.sendMail>[0]) => {
        const info = await transport.sendMail(mail);
        sent.push(JSON.parse(info.message as unknown as string));
        return info;
      },
    } as never);

    await adapter.send(message);

    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ subject: "Sign in to Acme" });
    expect(JSON.stringify(sent[0].from)).toContain("hello@acme.example");
    expect(JSON.stringify(sent[0].to)).toContain("dana@example.com");
    expect(sent[0].html).toContain(url.replaceAll("&", "&amp;"));
    expect(sent[0].html).toMatch(/^<!DOCTYPE html/i);
    expect(sent[0].text).toContain(url);
    expect(sent[0].text).not.toContain("<");
  });

  it("SMTP sets Reply-To when the message has one", async () => {
    const transport = nodemailer.createTransport({ jsonTransport: true });
    const sent: { replyTo?: unknown }[] = [];
    const adapter = new SmtpEmailAdapter({
      sendMail: async (mail: Parameters<typeof transport.sendMail>[0]) => {
        const info = await transport.sendMail(mail);
        sent.push(JSON.parse(info.message as unknown as string));
        return info;
      },
    } as never);
    await adapter.send({ ...message, replyTo: "asker@example.com" });
    expect(JSON.stringify(sent[0].replyTo)).toContain("asker@example.com");
  });

  it("both report a refusal as an error", async () => {
    const resend = new ResendEmailAdapter({
      emails: { send: async () => ({ data: null, error: { message: "domain not verified", name: "validation_error" }, headers: null }) },
    } as never);
    const smtp = new SmtpEmailAdapter({
      sendMail: async () => {
        throw new Error("550 relay denied");
      },
    } as never);

    await expect(resend.send(message)).rejects.toThrow("domain not verified");
    await expect(smtp.send(message)).rejects.toThrow("550 relay denied");
  });
});

describe("emailProviderName", () => {
  it("follows EMAIL_PROVIDER, else SMTP_HOST, else Resend", () => {
    expect(emailProviderName({ EMAIL_PROVIDER: "smtp" })).toBe("smtp");
    expect(emailProviderName({ EMAIL_PROVIDER: "Resend", SMTP_HOST: "mail.example" })).toBe("resend");
    expect(emailProviderName({ SMTP_HOST: "mail.example" })).toBe("smtp");
    expect(emailProviderName({})).toBe("resend");
  });

  it("rejects a provider it doesn't have", () => {
    expect(() => emailProviderName({ EMAIL_PROVIDER: "sendgrid" })).toThrow(/resend" or "smtp/);
  });
});

describe("smtpTransportFromEnv", () => {
  it("needs a host", () => {
    expect(() => smtpTransportFromEnv({})).toThrow(/SMTP_HOST/);
  });

  it("uses TLS from the start on 465 and STARTTLS elsewhere", () => {
    const options = (env: Record<string, string>) => (smtpTransportFromEnv(env) as unknown as { options: { port: number; secure: boolean } }).options;
    expect(options({ SMTP_HOST: "mail.example", SMTP_PORT: "465" })).toMatchObject({ port: 465, secure: true });
    expect(options({ SMTP_HOST: "mail.example" })).toMatchObject({ port: 587, secure: false });
  });

  it("refuses to send without TLS unless SMTP_ALLOW_PLAINTEXT is set", () => {
    const options = (env: Record<string, string>) => (smtpTransportFromEnv(env) as unknown as { options: { requireTLS: boolean } }).options;
    expect(options({ SMTP_HOST: "mail.example" }).requireTLS).toBe(true);
    expect(options({ SMTP_HOST: "mail.example", SMTP_PORT: "2525" }).requireTLS).toBe(true);
    expect(options({ SMTP_HOST: "localhost", SMTP_PORT: "1025", SMTP_ALLOW_PLAINTEXT: "true" }).requireTLS).toBe(false);
  });
});
