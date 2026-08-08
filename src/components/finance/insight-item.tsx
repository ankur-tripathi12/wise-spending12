import { AlertTriangle, Info, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export type InsightSeverity = "info" | "warning" | "critical";

export function InsightItem({
  headline,
  detail,
  severity = "info",
  className,
}: {
  headline: string;
  detail?: string;
  severity?: InsightSeverity;
  className?: string;
}) {
  const Icon = severity === "info" ? Info : severity === "warning" ? TrendingUp : AlertTriangle;

  return (
    <div className={cn("flex gap-3 border-b border-border py-3 last:border-0", className)}>
      <Icon
        className={cn(
          "mt-0.5 size-4 shrink-0",
          severity === "info" && "text-muted-foreground",
          severity === "warning" && "text-warning",
          severity === "critical" && "text-negative",
        )}
      />
      <div className="min-w-0">
        <p className="text-sm leading-snug">{headline}</p>
        {detail ? <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p> : null}
      </div>
    </div>
  );
}
