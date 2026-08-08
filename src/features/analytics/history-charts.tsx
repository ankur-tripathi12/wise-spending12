import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  chartAxisProps,
  chartTooltipStyle,
} from "@/components/finance/chart-container";
import type { MonthlyTotal } from "@/lib/finance/analytics";
import { formatCurrency } from "@/lib/format";

/** Income beside expenses, month by month — the shape of the financial position. */
export function IncomeVsExpense({
  months,
  currency,
  loading,
}: {
  months: MonthlyTotal[];
  currency: string;
  loading: boolean;
}) {
  const enough = months.length >= 1;

  return (
    <ChartContainer
      title="Income vs expenses"
      description={
        months.length > 1
          ? `Last ${months.length} months with recorded activity`
          : "Recorded activity for this month"
      }
      loading={loading}
      isEmpty={!enough}
      emptyMessage="No income or expenses recorded yet."
      height={240}
    >
      <figure
        className="size-full"
        aria-label={months
          .map(
            (m) =>
              `${m.label}: income ${formatCurrency(m.income, currency)}, expenses ${formatCurrency(m.expenses, currency)}`,
          )
          .join("; ")}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months} margin={{ top: 4, right: 8, bottom: 0, left: 4 }} barGap={2}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="label" {...chartAxisProps} />
            <YAxis
              width={56}
              tickFormatter={(value: number) => formatCurrency(value, currency, { compact: true })}
              {...chartAxisProps}
            />
            <Tooltip
              {...chartTooltipStyle}
              formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
            />
            <Legend
              iconType="square"
              iconSize={8}
              wrapperStyle={{ fontSize: 11, color: "var(--color-muted-foreground)" }}
            />
            <Bar dataKey="income" name="Income" fill="var(--color-primary)" radius={[2, 2, 0, 0]} />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="var(--color-primary)"
              fillOpacity={0.35}
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </figure>
    </ChartContainer>
  );
}

/** Monthly expense totals across the available history. */
export function MonthlySpending({
  months,
  currency,
  loading,
}: {
  months: MonthlyTotal[];
  currency: string;
  loading: boolean;
}) {
  return (
    <ChartContainer
      title="Monthly spending"
      description="Total expenses per month, using only months with recorded transactions"
      loading={loading}
      isEmpty={months.length < 2}
      emptyMessage="More history needed. Keep recording transactions to compare spending across months."
      height={240}
    >
      <figure
        className="size-full"
        aria-label={months
          .map((m) => `${m.label}: ${formatCurrency(m.expenses, currency)}`)
          .join("; ")}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months} margin={{ top: 4, right: 8, bottom: 0, left: 4 }}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="label" {...chartAxisProps} />
            <YAxis
              width={56}
              tickFormatter={(value: number) => formatCurrency(value, currency, { compact: true })}
              {...chartAxisProps}
            />
            <Tooltip
              {...chartTooltipStyle}
              formatter={(value: number) => [formatCurrency(value, currency), "Expenses"]}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="var(--color-primary)"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </figure>
    </ChartContainer>
  );
}
