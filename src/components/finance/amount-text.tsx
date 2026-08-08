import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

/**
 * Every money figure in the app renders through this component so sign,
 * color semantics and tabular alignment stay identical everywhere.
 */
export function AmountText({
  value,
  currency,
  tone = "auto",
  signed = false,
  decimals = false,
  className,
}: {
  value: number;
  currency: string;
  tone?: "auto" | "neutral" | "positive" | "negative" | "muted";
  signed?: boolean;
  decimals?: boolean;
  className?: string;
}) {
  const resolved =
    tone === "auto" ? (value > 0 ? "positive" : value < 0 ? "negative" : "neutral") : tone;

  return (
    <span
      className={cn(
        "tabular",
        resolved === "positive" && "text-positive",
        resolved === "negative" && "text-negative",
        resolved === "muted" && "text-muted-foreground",
        className,
      )}
    >
      {formatCurrency(value, currency, { signed, decimals })}
    </span>
  );
}
