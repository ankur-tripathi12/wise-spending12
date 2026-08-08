import { budgetStatus } from "@/lib/finance/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export function BudgetProgress({
  label,
  spent,
  limit,
  currency,
  className,
}: {
  label: string;
  spent: number;
  limit: number;
  currency: string;
  className?: string;
}) {
  const status = budgetStatus(spent, limit);
  const ratio = limit > 0 ? Math.min(spent / limit, 1) : 0;

  return (
    <div className={cn("py-3", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium">{label}</span>
        <span className="text-sm tabular text-muted-foreground">
          {formatCurrency(spent, currency)}
          <span className="text-subtle-foreground"> / {formatCurrency(limit, currency)}</span>
        </span>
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
        {status === "over" ? ` · over by ${formatCurrency(spent - limit, currency)}` : ""}
      </p>
    </div>
  );
}
