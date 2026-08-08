import type { ReactNode } from "react";
import { budgetStatus } from "@/lib/finance/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function BudgetProgress({
  label,
  spent,
  limit,
  currency,
  actions,
  className,
}: {
  label: string;
  spent: number;
  limit: number;
  currency: string;
  /** Optional row-level controls (edit / delete) rendered beside the label. */
  actions?: ReactNode;
  className?: string;
}) {
  const status = budgetStatus(spent, limit);
  // The bar is capped at 100% even when the percentage in the text is higher.
  const ratio = limit > 0 ? Math.min(spent / limit, 1) : 0;
  const difference = limit - spent;
  const remainder =
    limit <= 0
      ? null
      : difference > 0
        ? `${formatCurrency(difference, currency)} remaining`
        : difference < 0
          ? `over by ${formatCurrency(-difference, currency)}`
          : "budget fully used";

  return (
    <div className={cn("py-3", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium">{label}</span>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm tabular text-muted-foreground">
            {formatCurrency(spent, currency)}
            <span className="text-subtle-foreground"> / {formatCurrency(limit, currency)}</span>
          </span>
          {actions}
        </div>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-sm bg-elevated">
        <div
          className={cn(
            "h-full rounded-sm transition-[width] duration-150 ease-out",
            status === "over" && "bg-negative",
            status === "warning" && "bg-warning",
            status === "ok" && "bg-primary",
          )}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <p
        className={cn(
          "mt-1.5 text-xs tabular",
          status === "over" && "text-negative",
          status === "warning" && "text-warning",
          status === "ok" && "text-muted-foreground",
        )}
      >
        {limit > 0 ? `${formatPercent((spent / limit) * 100)} used` : "No budget set"}
        {remainder ? ` · ${remainder}` : ""}
      </p>
    </div>
  );
}
