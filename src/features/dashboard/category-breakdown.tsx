import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  ChartContainer,
  chartTooltipStyle,
} from "@/components/finance/chart-container";
import type { CategorySlice } from "@/lib/finance/dashboard";
import { formatCurrency, formatPercent } from "@/lib/format";

/**
 * One accent, stepped in opacity — a restrained alternative to a rainbow
 * palette while still separating slices.
 */
const sliceOpacity = [1, 0.8, 0.62, 0.46, 0.32, 0.2];

export function CategoryBreakdown({
  slices,
  currency,
  loading,
}: {
  slices: CategorySlice[];
  currency: string;
  loading: boolean;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.total, 0);

  return (
    <ChartContainer
      title="Where the money went"
      description="Expenses by category for the selected month"
      loading={loading}
      isEmpty={slices.length === 0}
      emptyMessage="No expenses recorded for this month yet."
      height={260}
      fluidOnMobile
    >
      <div className="flex h-full flex-col gap-4 sm:flex-row sm:items-center">
        <figure
          className="hidden sm:block sm:h-full sm:w-2/5"
          aria-label={`Expense split across ${slices.length} categories totalling ${formatCurrency(total, currency)}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="total"
                nameKey="name"
                innerRadius="62%"
                outerRadius="92%"
                paddingAngle={1}
                stroke="var(--color-surface)"
                strokeWidth={1}
              >
                {slices.map((slice, index) => (
                  <Cell
                    key={slice.name}
                    fill="var(--color-primary)"
                    fillOpacity={sliceOpacity[index] ?? 0.16}
                  />
                ))}
              </Pie>
              <Tooltip
                {...chartTooltipStyle}
                formatter={(value: number, name: string) => [formatCurrency(value, currency), name]}
              />
            </PieChart>
          </ResponsiveContainer>
        </figure>

        <ul className="flex-1 sm:pl-2">
          {slices.map((slice, index) => (
            <li
              key={slice.name}
              className="flex items-center gap-2 border-b border-border py-2 text-sm last:border-0"
            >
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-sm bg-primary"
                style={{ opacity: sliceOpacity[index] ?? 0.16 }}
              />
              <span className="min-w-0 flex-1 truncate">{slice.name}</span>
              <span className="tabular text-xs text-subtle-foreground">
                {formatPercent(slice.share)}
              </span>
              <span className="tabular font-medium">{formatCurrency(slice.total, currency)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartContainer>
  );
}
