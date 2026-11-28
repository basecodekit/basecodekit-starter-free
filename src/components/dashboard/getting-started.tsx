import Link from "next/link";
import type { ChecklistStep } from "@/core/onboarding/checklist";

/** The overview's "Getting started" card. Every layout renders this one;
 * `className` gives it the layout's surface. `hrefs` maps a step's real
 * path to another URL (the preview's). */
export function GettingStarted({
  steps,
  className,
  hrefs,
}: {
  steps: ChecklistStep[];
  className: string;
  hrefs?: Partial<Record<string, string>>;
}) {
  const done = steps.filter((step) => step.done).length;
  return (
    <section aria-labelledby="getting-started-heading" className={className} data-testid="getting-started">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="getting-started-heading" className="font-medium">
          Getting started
        </h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {done} of {steps.length} done
        </span>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Getting started progress"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
      >
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ul className="mt-4 divide-y text-sm">
        {steps.map((step) => (
          <li key={step.id} className="flex items-center gap-3 py-2.5" data-done={step.done}>
            <span
              aria-hidden
              className={`grid size-5 shrink-0 place-items-center rounded-full border text-[11px] ${step.done ? "border-transparent bg-primary text-primary-foreground" : "text-transparent"}`}
            >
              ✓
            </span>
            <span className="min-w-0 flex-1">
              <span className={step.done ? "text-muted-foreground line-through" : "font-medium"}>{step.label}</span>
              <span className="sr-only">{step.done ? " (done)" : " (to do)"}</span>
              {!step.done && <span className="block text-xs text-muted-foreground">{step.description}</span>}
            </span>
            {!step.done && (
              <Link href={hrefs?.[step.href] ?? step.href} className="shrink-0 text-xs font-medium underline-offset-4 hover:underline">
                Start →
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
