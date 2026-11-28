import type { WhatsNewEntry } from "@/config/support.config";
import { ContactForm } from "./contact-form";
import { PAGE_CONTAINER } from "@/components/dashboard/page-container";

export interface HelpViewProps {
  docsUrl: string | null;
  statusUrl: string | null;
  /** Whether `SUPPORT_EMAIL` is set, so the contact form can send. */
  contactEnabled: boolean;
  whatsNew: WhatsNewEntry[];
  /** Preview only: show the form without sending. */
  contactReadOnly?: boolean;
}

const card = "rounded-xl border bg-card p-6 text-card-foreground shadow-card backdrop-blur-surface";
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

/** Docs and status links, what's new, and a contact form, all from
 * `support.config.ts`. Every layout renders this one; `panel` gives it the
 * layout's surface. */
export function HelpView({ docsUrl, statusUrl, contactEnabled, whatsNew, contactReadOnly = false, panel = card }: HelpViewProps & { panel?: string }) {
  const links = [
    docsUrl && { href: docsUrl, label: "Documentation", description: "Guides and answers to common questions." },
    statusUrl && { href: statusUrl, label: "Status", description: "Whether everything is up, and any incidents." },
  ].filter((link): link is { href: string; label: string; description: string } => Boolean(link));

  return (
    <main className={PAGE_CONTAINER}>
      <div>
        <h1 className="font-heading text-xl font-semibold">Help</h1>
        <p className="mt-1 text-sm text-muted-foreground">Find an answer, see what changed, or get in touch.</p>
      </div>

      {links.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className={`${panel} block hover:border-foreground/30`}>
              <span className="text-sm font-semibold">{link.label} ↗</span>
              <span className="mt-1 block text-sm text-muted-foreground">{link.description}</span>
            </a>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className={panel} aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-sm font-semibold">
            Contact us
          </h2>
          {contactEnabled ? (
            <ContactForm readOnly={contactReadOnly} />
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">The contact form isn&apos;t set up yet.</p>
          )}
        </section>

        <section className={panel} aria-labelledby="whats-new-heading">
          <h2 id="whats-new-heading" className="text-sm font-semibold">
            What&apos;s new
          </h2>
          {whatsNew.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <ol className="mt-3 flex flex-col gap-4" data-testid="whats-new">
              {whatsNew.map((entry) => (
                <li key={`${entry.date}-${entry.title}`}>
                  <time dateTime={entry.date} className="text-xs text-muted-foreground">
                    {dateFormat.format(new Date(`${entry.date}T00:00:00Z`))}
                  </time>
                  <p className="text-sm font-medium">{entry.title}</p>
                  <p className="text-sm text-muted-foreground">{entry.body}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
