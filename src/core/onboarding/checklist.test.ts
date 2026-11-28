import { describe, expect, it } from "vitest";
import { buildChecklist, checklistFor, type ChecklistFacts } from "./checklist";

const fresh: ChecklistFacts = {
  members: 1,
  pendingInvites: 0,
  hasLogo: false,
};
const finished: ChecklistFacts = {
  members: 2,
  pendingInvites: 0,
  hasLogo: true,
};
const done = (facts: ChecklistFacts) =>
  Object.fromEntries(buildChecklist(facts).map((step) => [step.id, step.done]));

describe("buildChecklist", () => {
  it("starts with nothing done", () => {
    expect(Object.values(done(fresh))).not.toContain(true);
  });

  it("counts a sent invite or a second member as inviting a teammate", () => {
    expect(done({ ...fresh, pendingInvites: 1 }).invite).toBe(true);
    expect(done({ ...fresh, members: 2 }).invite).toBe(true);
  });

  it("ticks the logo once one is uploaded", () => {
    expect(done({ ...fresh, hasLogo: true }).logo).toBe(true);
  });


  it("links each step to where it's done", () => {
    for (const step of buildChecklist(fresh)) expect(step.href).toMatch(/^\//);
  });
});

describe("checklistFor", () => {
  it("shows owners and admins what's left", () => {
    expect(checklistFor("owner", fresh)).not.toBeNull();
    expect(checklistFor("admin", { ...fresh, hasLogo: true })).not.toBeNull();
  });

  it("hides once every step is done", () => {
    expect(checklistFor("owner", finished)).toBeNull();
  });

  it("never shows members, who can't do the steps", () => {
    expect(checklistFor("member", fresh)).toBeNull();
  });
});
