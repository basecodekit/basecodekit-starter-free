import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DASHBOARD_VIEWS } from "@/components/dashboard/layouts";
import { dashboardLayout } from "@/config/layout.config";
import { supportConfig, supportEmail } from "@/config/support.config";
import { auth } from "@/lib/auth";

/** Help: docs and status links, what's new, and a contact form. Personal,
 * not org-scoped: it needs a session but no org. */
export default async function HelpPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=/help");

  const { Help } = DASHBOARD_VIEWS[dashboardLayout];
  return <Help docsUrl={supportConfig.docsUrl} statusUrl={supportConfig.statusUrl} contactEnabled={supportEmail() !== null} whatsNew={supportConfig.whatsNew} />;
}
