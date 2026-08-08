import { StatBlock } from "@/components/finance/stat-block";
import { percentChange, type MonthSummary } from "@/lib/finance/dashboard";
import { monthLabel } from "@/lib/format";

/**
 * The four figures that answer "what happened to my money this month".
 * Comparisons only appear when the previous month has data to compare against.
 */
export function FinancialSummary({
  summary,
  previous,
  comparable,
  currency,
  previousMonth,
  comparisonLabel,
}: {
  summary: MonthSummary;
  previous: MonthSummary;
  /**
   * The selected month restricted to the same window `previous` covers. Deltas
   * use it so a month-to-date figure is never compared against a wider window.
   */
  comparable?: MonthSummary;
  currency: string;
  previousMonth: { month: number; year: number };
  /** Describes the window the previous figures cover, e.g. "Jul 2026 1-8". */
  comparisonLabel?: string;
}) {
  const hasPrevious = previous.income > 0 || previous.expenses > 0;
  const current = comparable ?? summary;
  const hint = hasPrevious
    ? `vs ${comparisonLabel ?? monthLabel(previousMonth.month, previousMonth.year)}`
    : undefined;
  const incomeDelta = hasPrevious ? percentChange(current.income, previous.income) : null;
  const expenseDelta = hasPrevious ? percentChange(current.expenses, previous.expenses) : null;
  const savingsDelta =
    hasPrevious && previous.savings > 0 ? percentChange(current.savings, previous.savings) : null;
  const rateDelta =
    current.savingsRate !== null && previous.savingsRate !== null
      ? current.savingsRate - previous.savingsRate
      : null;


  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-b border-border pb-6 sm:gap-6 lg:grid-cols-4">
      <StatBlock
        label="Income"
        value={summary.income}
        currency={currency}
        delta={incomeDelta}
        deltaGoodWhen="up"
        {...(incomeDelta !== null && hint ? { hint } : {})}
      />
      <StatBlock
        label="Expenses"
        value={summary.expenses}
        currency={currency}
        delta={expenseDelta}
        deltaGoodWhen="down"
        {...(expenseDelta !== null && hint ? { hint } : {})}
      />
      <StatBlock
        label="Savings"
        value={summary.savings}
        currency={currency}
        tone={summary.savings < 0 ? "negative" : "neutral"}
        delta={savingsDelta}
        deltaGoodWhen="up"
        {...(savingsDelta !== null && hint ? { hint } : {})}
      />
      <StatBlock
        label="Savings rate"
        value={summary.savingsRate}
        format="percent"
        currency={currency}
        delta={rateDelta}
        deltaGoodWhen="up"
        {...(summary.savingsRate === null
          ? { hint: "No income recorded" }
          : rateDelta !== null && hint
            ? { hint }
            : {})}
      />
    </div>
  );
}
