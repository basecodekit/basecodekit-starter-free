import type { LandingContent, LandingSection } from "@/types/config";

/** The landing page's sections when `landingContent.sections` is left out. */
export const DEFAULT_SECTIONS: readonly LandingSection[] = [
  { type: "hero" },
  { type: "features" },
  { type: "faq" },
];

/**
 * The sections to render, in order: the configured list, or the default
 * one. Throws on a type listed twice, since each section is a link target
 * (`#features`) and two would share an id.
 */
export function resolveSections(content: Pick<LandingContent, "sections">): readonly LandingSection[] {
  const sections = content.sections ?? DEFAULT_SECTIONS;
  const seen = new Set<string>();
  for (const section of sections) {
    if (seen.has(section.type)) {
      throw new Error(`landingContent.sections lists "${section.type}" twice; each section can appear once.`);
    }
    seen.add(section.type);
  }
  return sections;
}

/** Whether the page shows a section of this type (for header links). */
export const hasSection = (sections: readonly LandingSection[], type: LandingSection["type"]) =>
  sections.some((section) => section.type === type);
