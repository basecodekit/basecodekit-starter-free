import { DeleteAccountSection } from "./delete-account-section";
import { NotificationsSection } from "./notifications-section";
import { ProfileSection } from "./profile-section";
import { SecuritySection } from "./security-section";
import { SessionsSection } from "./sessions-section";
import type { AccountViewProps } from "./types";
import { PAGE_CONTAINER } from "@/components/dashboard/page-container";

/** The account page's markup: every section stacked. Data-free: the page
 * and `/dev/preview/dashboard` pass what it shows. */
export function AccountView({ profile, security, sessions, deletion, notifications, uploadsEnabled }: AccountViewProps) {
  return (
    <main className={PAGE_CONTAINER}>
      <div>
        <h1 className="text-xl font-semibold text-foreground">Your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Profile, sign-in and security for {profile.email}.</p>
      </div>
      <ProfileSection profile={profile} uploadsEnabled={uploadsEnabled} />
      <SecuritySection security={security} />
      <SessionsSection sessions={sessions} />
      <NotificationsSection settings={notifications} />
      <DeleteAccountSection deletion={deletion} />
    </main>
  );
}
