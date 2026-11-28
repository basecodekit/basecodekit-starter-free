/**
 * The "Getting started" card on a new org's overview: a few first steps,
 * each ticked off by what the org has actually done, never by a click on
 * the card. Once every step is done the card is gone for good, so there is
 * nothing to dismiss and nothing to store.
 */

export type ChecklistStepId =
  | "invite"
  | "logo";

export interface ChecklistStep {
  id: ChecklistStepId;
  label: string;
  description: string;
  href: string;
  done: boolean;
}

export interface ChecklistFacts {
  /** Members, the owner included. */
  members: number;
  /** Invites sent and not yet accepted. */
  pendingInvites: number;
  hasLogo: boolean;
}

/** The steps and whether each is done. An invite counts as soon as it's
 * sent: whether the teammate accepts is up to them. */
export function buildChecklist(facts: ChecklistFacts): ChecklistStep[] {
  return [
    {
      id: "invite",
      label: "Invite a teammate",
      description: "Work on this organization together.",
      href: "/settings?tab=members",
      done: facts.members > 1 || facts.pendingInvites > 0,
    },
    {
      id: "logo",
      label: "Set your logo",
      description: "Shown in the dashboard and in the emails you send.",
      href: "/settings",
      done: facts.hasLogo,
    },
  ];
}

/** The checklist to show, or `null` when there's nothing left to do or the
 * viewer can't do the steps (members can't invite, buy or change the logo). */
export function checklistFor(role: "owner" | "admin" | "member", facts: ChecklistFacts): ChecklistStep[] | null {
  if (role === "member") return null;
  const steps = buildChecklist(facts);
  return steps.every((step) => step.done) ? null : steps;
}
