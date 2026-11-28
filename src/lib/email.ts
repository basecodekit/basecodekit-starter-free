import { MagicLinkEmail } from "@/emails/magic-link";
import { OrgInviteEmail } from "@/emails/org-invite";
import { VerifyEmail } from "@/emails/verify-email";
import { SupportRequestEmail } from "@/emails/support-request";
import { siteConfig } from "@/config/site.config";
import { brand } from "@/core/brand";

import { emailFrom, sendEmail } from "@/lib/mailer";

/** Sends one message, naming what failed so the caller's log says which
 * email it was. Which provider carries it is `src/lib/mailer.ts`'s job. */
async function deliver(what: string, message: Omit<Parameters<typeof sendEmail>[0], "from">): Promise<void> {
  try {
    await sendEmail({ from: emailFrom(), ...message });
  } catch (error) {
    throw new Error(`Failed to send ${what}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

export async function sendMagicLinkEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  await deliver("magic link email", {
    to: email,
    subject: `Sign in to ${siteConfig.name}`,
    react: MagicLinkEmail({
      url,
      siteName: siteConfig.name,
      brand: brand.email,
    }),
  });
}

export async function sendVerifyEmail({ email, url }: { email: string; url: string }) {
  await deliver("verification email", {
    to: email,
    subject: `Confirm your email for ${siteConfig.name}`,
    react: VerifyEmail({
      url,
      siteName: siteConfig.name,
      heading: "Confirm your email address",
      body: `Confirm that this is your email address for ${siteConfig.name}.`,
      buttonLabel: "Confirm email",
      brand: brand.email,
    }),
  });
}

/** Goes to the address being replaced: the change only goes on once it's approved. */
export async function sendChangeEmailApproval({ email, newEmail, url }: { email: string; newEmail: string; url: string }) {
  await deliver("email change approval", {
    to: email,
    subject: `Approve your email change for ${siteConfig.name}`,
    react: VerifyEmail({
      url,
      siteName: siteConfig.name,
      heading: "Approve your email change",
      body: `Your ${siteConfig.name} account is asked to move to ${newEmail}. Approve it to continue; we then send a confirmation link to the new address.`,
      buttonLabel: "Approve change",
      brand: brand.email,
    }),
  });
}

export async function sendOrgInviteEmail({
  email,
  url,
  orgName,
  orgLogoUrl,
  inviterName,
}: {
  email: string;
  url: string;
  orgName: string;
  /** The org's uploaded logo, shown instead of the site's. */
  orgLogoUrl?: string | null;
  inviterName: string;
}) {
  await deliver("org invite email", {
    to: email,
    subject: `${inviterName} invited you to join ${orgName} on ${siteConfig.name}`,
    react: OrgInviteEmail({
      url,
      orgName,
      siteName: siteConfig.name,
      brand: orgLogoUrl ? { ...brand.email, logoUrl: orgLogoUrl } : brand.email,
      logoAlt: orgLogoUrl ? orgName : siteConfig.name,
      inviterName,
    }),
  });
}


/** A Help page message, to the app's support inbox. Replies go to the
 * person who wrote. The subject line is prefixed so it's easy to filter. */
export async function sendSupportRequestEmail(input: {
  to: string;
  fromName: string;
  fromEmail: string;
  orgName: string | null;
  subject: string;
  message: string;
}) {
  await deliver("support request", {
    to: input.to,
    replyTo: input.fromEmail,
    subject: `[${siteConfig.name} support] ${input.subject}`,
    react: SupportRequestEmail({ siteName: siteConfig.name, brand: brand.email, ...input }),
  });
}
