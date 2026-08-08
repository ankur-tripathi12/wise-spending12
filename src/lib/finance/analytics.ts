import type { TransactionView } from "@/components/finance/transaction-row";
import { summarize, type MonthSummary } from "@/lib/finance/dashboard";
import { formatCurrency, MONTH_NAMES } from "@/lib/format";

/**
 * Pure analytics aggregations. These sit on top of the shared dashboard maths
 * (`summarize`, `categoryBreakdown`, `budgetRows`) rather than re-deriving any
 * figure, so Dashboard, Budgets, Analytics and Insights always agree.
 */

const dayOf = (isoDate: string) => Number(isoDate.slice(8, 10));
const daysInMonth = (month: number, year: number) => new Date(year, month, 0).getDate();

/** Minimal shape needed for multi-month aggregation. */
export interface HistoryRow {
  type: "INCOME" | "EXPENSE";
  amount: number;
  date: string;
}

export interface MonthlyTotal {
  key: string;
  /** Short axis label, e.g. "Jul". */
  label: string;
  month: number;
  year: number;
  income: number;
  expenses: number;
  savings: number;
}

/**
 * Totals per calendar month. Only months that actually contain transactions are
 * returned — missing history is never filled with zeroes.
 */
export function monthlyTotals(rows: HistoryRow[]): MonthlyTotal[] {
  const buckets = new Map<string, MonthlyTotal>();
  for (const row of rows) {
    const year = Number(row.date.slice(0, 4));
    const month = Number(row.date.slice(5, 7));
    const key = `${year}-${String(month).padStart(2, "0")}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        key,
        label: `${(MONTH_NAMES[month - 1] ?? "").slice(0, 3)} ${String(year).slice(2)}`,
        month,
        year,
        income: 0,
        expenses: 0,
        savings: 0,
      };
      buckets.set(key, bucket);
    }
    if (row.type === "INCOME") bucket.income += row.amount;
    else bucket.expenses += row.amount;
  }
  return [...buckets.values()]
    .map((bucket) => ({ ...bucket, savings: bucket.income - bucket.expenses }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

export interface CategoryTotal {
  name: string;
  total: number;
  share: number;
  count: number;
}

/**
 * Every expense category with its amount and share of total spending, highest
 * first. Unlike the dashboard breakdown nothing is folded into "Other" — the
 * analytics table is meant to be exhaustive.
 */
export function categoryTotals(transactions: TransactionView[]): CategoryTotal[] {
  const totals = new Map<string, { total: number; count: number }>();
  let grand = 0;
  for (const t of transactions) {
    if (t.type !== "EXPENSE") continue;
    const entry = totals.get(t.categoryName) ?? { total: 0, count: 0 };
    entry.total += t.amount;
    entry.count += 1;
    totals.set(t.categoryName, entry);
    grand += t.amount;
  }
  if (grand === 0) return [];
  return [...totals.entries()]
    .map(([name, entry]) => ({
      name,
      total: entry.total,
      count: entry.count,
      share: (entry.total / grand) * 100,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Largest expenses in the selected month, biggest first. */
export function largestExpenses(transactions: TransactionView[], limit = 5): TransactionView[] {
  return transactions
    .filter((t) => t.type === "EXPENSE")
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export interface Pattern {
  id: string;
  label: string;
  value: string;
  detail?: string;
}

/**
 * Descriptive, factual patterns only — no recommendations (those belong to
 * Insights) and nothing that the data can't support.
 */
export function spendingPatterns({
  transactions,
  currency,
  month,
  year,
  today = new Date(),
}: {
  transactions: TransactionView[];
  currency: string;
  month: number;
  year: number;
  today?: Date;
}): Pattern[] {
  const expenses = transactions.filter((t) => t.type === "EXPENSE");
  if (expenses.length === 0) return [];

  const summary: MonthSummary = summarize(transactions);
  const patterns: Pattern[] = [];

  const categories = categoryTotals(transactions);
  const top = categories[0];
  if (top) {
    patterns.push({
      id: "top-category",
      label: "Highest-spending category",
      value: top.name,
      detail: `${formatCurrency(top.total, currency)} · ${top.share.toFixed(0)}% of spending`,
    });
  }

  const largest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
  if (largest) {
    patterns.push({
      id: "largest-transaction",
      label: "Largest transaction",
      value: formatCurrency(largest.amount, currency),
      detail: `${largest.description || largest.categoryName} · ${largest.categoryName}`,
    });
  }

  if (expenses.length >= 3) {
    patterns.push({
      id: "average-transaction",
      label: "Average transaction size",
      value: formatCurrency(summary.expenses / expenses.length, currency),
      detail: `Across ${expenses.length} expenses`,
    });
  }

  const isOngoing = today.getMonth() + 1 === month && today.getFullYear() === year;
  const totalDays = daysInMonth(month, year);
  const elapsedDays = isOngoing ? Math.min(today.getDate(), totalDays) : totalDays;
  if (elapsedDays >= 5) {
    patterns.push({
      id: "daily-average",
      label: "Average daily spending",
      value: formatCurrency(summary.expenses / elapsedDays, currency),
      detail: `${formatCurrency(summary.expenses, currency)} over ${elapsedDays} days`,
    });
  }

  // Weekend vs weekday needs enough transactions on both sides to mean anything.
  let weekend = 0;
  let weekday = 0;
  let weekendCount = 0;
  let weekdayCount = 0;
  let weekendDays = 0;
  let weekdayDays = 0;
  for (let day = 1; day <= elapsedDays; day += 1) {
    const dow = new Date(year, month - 1, day).getDay();
    if (dow === 0 || dow === 6) weekendDays += 1;
    else weekdayDays += 1;
  }
  for (const t of expenses) {
    const dow = new Date(year, month - 1, dayOf(t.date)).getDay();
    if (dow === 0 || dow === 6) {
      weekend += t.amount;
      weekendCount += 1;
    } else {
      weekday += t.amount;
      weekdayCount += 1;
    }
  }
  if (weekendCount >= 3 && weekdayCount >= 3 && weekendDays > 0 && weekdayDays > 0) {
    const weekendRate = weekend / weekendDays;
    const weekdayRate = weekday / weekdayDays;
    patterns.push({
      id: "weekend-weekday",
      label: "Weekend vs weekday",
      value: `${formatCurrency(weekendRate, currency)} vs ${formatCurrency(weekdayRate, currency)} a day`,
      detail: `${formatCurrency(weekend, currency)} across ${weekendDays} weekend days, ${formatCurrency(weekday, currency)} across ${weekdayDays} weekdays`,
    });
  }

  if (categories.length >= 3) {
    const topThree = categories.slice(0, 3).reduce((sum, entry) => sum + entry.share, 0);
    patterns.push({
      id: "concentration",
      label: "Category concentration",
      value: `${topThree.toFixed(0)}% in top 3`,
      detail: categories
        .slice(0, 3)
        .map((entry) => entry.name)
        .join(", "),
    });
  }

  return patterns;
}
