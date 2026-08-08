import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMonth } from "@/hooks/use-month";
import { monthLabel, nextMonth, previousMonth } from "@/lib/format";

export function MonthSelector() {
  const { month, year, setMonth } = useMonth();
  const today = new Date();
  const isCurrent = month === today.getMonth() + 1 && year === today.getFullYear();

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Previous month"
        onClick={() => {
          const prev = previousMonth(month, year);
          setMonth(prev.month, prev.year);
        }}
        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="min-w-[7.5rem] text-center text-sm font-medium tabular">
        {monthLabel(month, year)}
      </span>
      <button
        type="button"
        aria-label="Next month"
        disabled={isCurrent}
        onClick={() => {
          const next = nextMonth(month, year);
          setMonth(next.month, next.year);
        }}
        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
