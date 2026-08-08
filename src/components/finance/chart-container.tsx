import type { CSSProperties, ReactNode } from "react";
import { Panel } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Wraps every chart so titles, heights, loading and empty states are identical
 * across Analytics and the Dashboard.
 */
export function ChartContainer({
  title,
  description,
  action,
  loading,
  isEmpty,
  emptyMessage = "No data for this period yet.",
  height = 240,
  /** Lets the body collapse to its content on mobile, where charts are hidden. */
  fluidOnMobile = false,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  loading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  height?: number;
  fluidOnMobile?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Panel className={cn("flex flex-col", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div
        className={cn("w-full", fluidOnMobile && "sm:h-[var(--chart-height)]")}
        style={
          fluidOnMobile
            ? ({ "--chart-height": `${height}px` } as CSSProperties)
            : { height }
        }
      >
        {loading ? (
          <Skeleton className="size-full rounded-md" />
        ) : isEmpty ? (
          <EmptyState title="Nothing to chart" description={emptyMessage} compact />
        ) : (
          children
        )}
      </div>
    </Panel>
  );
}

/** Shared axis / tooltip formatting so no chart invents its own style. */
export const chartAxisProps = {
  tick: { fontSize: 11, fill: "var(--color-subtle-foreground)" },
  stroke: "var(--color-border)",
  tickLine: false,
} as const;

export const chartTooltipStyle = {
  contentStyle: {
    borderRadius: 6,
    border: "1px solid var(--color-border)",
    background: "var(--color-surface)",
    fontSize: 12,
    boxShadow: "var(--shadow-overlay)",
  },
  labelStyle: { color: "var(--color-muted-foreground)", fontSize: 11 },
} as const;
