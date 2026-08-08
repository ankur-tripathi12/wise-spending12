import {
  CartesianGrid,
  Line,
  LineChart,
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
import type { SpendPoint } from "@/lib/finance/dashboard";
import { formatCurrency, monthLabel } from "@/lib/format";

/** Cumulative spend through the month, with last month drawn for context. */
export function SpendingTrend({
  points,
  currency,
  loading,
  selected,
  previous,
  hasPrevious,
}: {
  points: SpendPoint[];
  currency: string;
  loading: boolean;
  selected: { month: number; year: number };
  previous: { month: number; year: number };
  hasPrevious: boolean;
}) {
  const isEmpty = points.every((point) => !point.current);
  const total = points.reduce((max, point) => Math.max(max, point.current ?? 0), 0);
  const lastDay = points.length;
  const previousTotal = points[points.length - 1]?.previous ?? null;
  const previousLabel = `${monthLabel(previous.month, previous.year)} 1\u2013${lastDay}`;
  const comparison =
    hasPrevious && previousTotal !== null
      ? ` \u00b7 ${previousLabel}: ${formatCurrency(previousTotal, currency)}`
      : "";

  return (
    <ChartContainer
      title="Spending overview"
      description={`${monthLabel(selected.month, selected.year)} 1\u2013${lastDay}: ${formatCurrency(total, currency)}${comparison}`}
      loading={loading}
      isEmpty={isEmpty}
      emptyMessage="No expenses recorded for this month yet."
      height={260}
    >
      <figure
        className="size-full"
        aria-label={`Cumulative spending by day, reaching ${formatCurrency(total, currency)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 4, right: 8, bottom: 0, left: 4 }}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="label"
              interval="preserveStartEnd"
              minTickGap={24}
              {...chartAxisProps}
            />
            <YAxis
              width={56}
              tickFormatter={(value: number) => formatCurrency(value, currency, { compact: true })}
              {...chartAxisProps}
            />
            <Tooltip
              {...chartTooltipStyle}
              labelFormatter={(label: string) => `Day ${label}`}
              formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
            />
            {hasPrevious ? (
              <Line
                type="monotone"
                dataKey="previous"
                name={previousLabel}
                stroke="var(--color-subtle-foreground)"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                dot={false}
                activeDot={false}
              />
            ) : null}
            <Line
              type="monotone"
              dataKey="current"
              name={`${monthLabel(selected.month, selected.year)} 1\u2013${lastDay}`}
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </figure>
    </ChartContainer>
  );
}
