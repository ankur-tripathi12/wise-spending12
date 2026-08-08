import { cn } from "@/lib/utils";
import type { TransactionType } from "@/lib/finance/types";

export function TypeToggle({
  value,
  onChange,
  className,
}: {
  value: TransactionType;
  onChange: (value: TransactionType) => void;
  className?: string;
}) {
  const options: { value: TransactionType; label: string }[] = [
    { value: "EXPENSE", label: "Expense" },
    { value: "INCOME", label: "Income" },
  ];

  return (
    <div
      role="radiogroup"
      className={cn("grid grid-cols-2 gap-1 rounded-md border border-border p-1", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-sm py-1.5 text-sm font-medium transition-colors",
              active
                ? option.value === "INCOME"
                  ? "bg-positive-subtle text-positive"
                  : "bg-elevated text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
