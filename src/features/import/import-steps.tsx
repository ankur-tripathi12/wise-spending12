import { cn } from "@/lib/utils";

export const IMPORT_STEPS = ["Upload", "Map", "Review", "Confirm"] as const;
export type ImportStep = (typeof IMPORT_STEPS)[number];

export function ImportSteps({ current }: { current: ImportStep }) {
  const activeIndex = IMPORT_STEPS.indexOf(current);
  return (
    <ol
      className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
      aria-label="Import progress"
    >
      {IMPORT_STEPS.map((step, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2 py-1 font-medium",
                active && "bg-elevated text-foreground",
                !active && (done ? "text-positive" : "text-subtle-foreground"),
              )}
              aria-current={active ? "step" : undefined}
            >
              <span className="tabular">{index + 1}</span>
              {step}
              {done ? <span className="sr-only">(completed)</span> : null}
            </span>
            {index < IMPORT_STEPS.length - 1 ? (
              <span aria-hidden className="text-subtle-foreground">
                →
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
