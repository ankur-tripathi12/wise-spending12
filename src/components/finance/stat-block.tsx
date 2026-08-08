import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function StatBlock({
  label,
  value,
  currency,
  format = "currency",
  delta,
  deltaGoodWhen = "down",
  hint,
  tone = "neutral",
  className,
}: {
  label: string;
  /** null renders a dash — used when a figure can't be derived from the data. */
  value: number | null;
  currency: string;
  /** Percent figures (savings rate) share the same block, not a bespoke one. */
  format?: "currency" | "percent";
  delta?: number | null;
  deltaGoodWhen?: "up" | "down";
  hint?: string;
  tone?: "neutral" | "positive" | "negative";
  className?: string;
}) {
  const hasDelta = typeof delta === "number" && Number.isFinite(delta);
  const good = hasDelta
    ? deltaGoodWhen === "up"
      ? (delta as number) >= 0
      : (delta as number) <= 0
    : true;

  return (
    <div className={cn("py-1", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-subtle-foreground">{label}</p>
      <p
        className={cn(
          "mt-1.5 text-[1.375rem] font-semibold tabular leading-tight tracking-tight sm:text-2xl",
          tone === "positive" && "text-positive",
          tone === "negative" && "text-negative",
        )}
      >
        {value === null
          ? "—"
          : format === "percent"
            ? formatPercent(value, 1)
            : formatCurrency(value, currency)}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs">
        {hasDelta ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 tabular",
              good ? "text-positive" : "text-negative",
            )}
          >
            {(delta as number) >= 0 ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            )}
            {formatPercent(Math.abs(delta as number))}
          </span>
        ) : null}
        {hint ? <span className="text-muted-foreground">{hint}</span> : null}
      </div>
    </div>
  );
}
