import type { TransactionView } from "@/components/finance/transaction-row";
import type { BudgetView } from "@/hooks/use-finance";
import { budgetStatus } from "@/lib/finance/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { InsightSeverity } from "@/components/finance/insight-item";

/**
 * Pure, deterministic dashboard maths. No fetching, no formatting decisions
 * beyond the shared formatters, so every figure is testable in isolation.
 */

export interface MonthSummary {
  income: number;
  expenses: number;
  savings: number;
  /** null when income is zero — a rate would be meaningless. */
  savingsRate: number | null;
  expenseCount: number;
}

export function summarize(transactions: TransactionView[]): MonthSummary {
  let income = 0;
  let expenses = 0;
  let expenseCount = 0;
  for (const t of transactions) {
    if (t.type === "INCOME") income += t.amount;
    else {
      expenses += t.amount;
      expenseCount += 1;
    }
  }
  const savings = income - expenses;
  return {
    income,
    expenses,
    savings,
    savingsRate: income > 0 ? (savings / income) * 100 : null,
    expenseCount,
  };
}

/** Percentage change, or null when the baseline can't support a comparison. */
export function percentChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export interface SpendPoint {
  day: number;
  label: string;
  current: number | null;
  previous: number | null;
}

const daysInMonth = (month: number, year: number) => new Date(year, month, 0).getDate();

const dayOf = (isoDate: string) => Number(isoDate.slice(8, 10));

function cumulativeByDay(transactions: TransactionView[], days: number): number[] {
  const perDay = new Array<number>(days + 1).fill(0);
  for (const t of transactions) {
    if (t.type !== "EXPENSE") continue;
    const day = dayOf(t.date);
    if (day >= 1 && day <= days) perDay[day] = (perDay[day] ?? 0) + t.amount;
  }
  const cumulative = new Array<number>(days + 1).fill(0);
  let running = 0;
  for (let day = 1; day <= days; day += 1) {
    running += perDay[day] ?? 0;
    cumulative[day] = running;
  }
  return cumulative;
}

/**
 * Cumulative spend through the selected month, with the previous month drawn
 * alongside for context. For an ongoing month both lines stop at today, so the
 * comparison always covers the same elapsed days (e.g. Aug 1–8 vs Jul 1–8)
 * rather than a partial month against a full one.
 */
export function spendProgression(
  transactions: TransactionView[],
  previousTransactions: TransactionView[],
  month: number,
  year: number,
  today = new Date(),
): SpendPoint[] {
  const days = daysInMonth(month, year);
  const isOngoing = today.getMonth() + 1 === month && today.getFullYear() === year;
  const lastDayWithData = isOngoing ? Math.min(today.getDate(), days) : days;

  const current = cumulativeByDay(transactions, days);
  const previousDays = daysInMonth(month === 1 ? 12 : month - 1, month === 1 ? year - 1 : year);
  const previous = cumulativeByDay(previousTransactions, previousDays);

  const points: SpendPoint[] = [];
  for (let day = 1; day <= lastDayWithData; day += 1) {
    points.push({
      day,
      label: String(day),
      current: current[day] ?? 0,
      previous: day <= previousDays ? (previous[day] ?? 0) : null,
    });
  }
  return points;
}

export interface CategorySlice {
  name: string;
  total: number;
  share: number;
}

/** Largest expense categories, with the tail folded into a single "Other". */
export function categoryBreakdown(
  transactions: TransactionView[],
  limit = 5,
): CategorySlice[] {
  const totals = new Map<string, number>();
  let grand = 0;
  for (const t of transactions) {
    if (t.type !== "EXPENSE") continue;
    totals.set(t.categoryName, (totals.get(t.categoryName) ?? 0) + t.amount);
    grand += t.amount;
  }
  if (grand === 0) return [];

  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.slice(0, limit);
  const tail = sorted.slice(limit);
  const slices = head.map(([name, total]) => ({ name, total, share: (total / grand) * 100 }));
  if (tail.length > 0) {
    const total = tail.reduce((sum, [, value]) => sum + value, 0);
    slices.push({ name: "Other", total, share: (total / grand) * 100 });
  }
  return slices;
}

export interface BudgetRow {
  id: string;
  label: string;
  spent: number;
  limit: number;
  ratio: number;
}

/** Only categories the user actually budgeted for, worst first. */
export function budgetRows(budgets: BudgetView[], transactions: TransactionView[]): BudgetRow[] {
  const spentByCategory = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "EXPENSE" || !t.category_id) continue;
    spentByCategory.set(t.category_id, (spentByCategory.get(t.category_id) ?? 0) + t.amount);
  }
  return budgets
    .map((budget) => {
      const spent = spentByCategory.get(budget.category_id) ?? 0;
      return {
        id: budget.id,
        label: budget.categoryName,
        spent,
        limit: budget.amount,
        ratio: budget.amount > 0 ? spent / budget.amount : 0,
      };
    })
    .sort((a, b) => b.ratio - a.ratio);
}

export interface Insight {
  id: string;
  headline: string;
  detail?: string;
  severity: InsightSeverity;
}

/**
 * Deterministic rules only — each insight is derived from figures already on
 * screen, ranked so the most actionable one comes first.
 */
export function buildInsights({
  transactions,
  previousTransactions,
  budgets,
  currency,
  month,
  year,
  today = new Date(),
  max = 3,
}: {
  transactions: TransactionView[];
  previousTransactions: TransactionView[];
  budgets: BudgetView[];
  currency: string;
  month: number;
  year: number;
  today?: Date;
  max?: number;
}): Insight[] {
  const candidates: (Insight & { weight: number })[] = [];

  // 1. Budgets under pressure.
  for (const row of budgetRows(budgets, transactions)) {
    if (row.limit <= 0) continue;
    const status = budgetStatus(row.spent, row.limit);
    if (status === "over") {
      candidates.push({
        id: `budget-over-${row.id}`,
        headline: `You're over your ${row.label.toLowerCase()} budget by ${formatCurrency(row.spent - row.limit, currency)}.`,
        detail: `${formatCurrency(row.spent, currency)} spent against a ${formatCurrency(row.limit, currency)} limit.`,
        severity: "critical",
        weight: 100 + row.ratio,
      });
    } else if (status === "warning") {
      candidates.push({
        id: `budget-warning-${row.id}`,
        headline: `You've used ${formatPercent(row.ratio * 100)} of your ${row.label.toLowerCase()} budget.`,
        detail: `${formatCurrency(row.limit - row.spent, currency)} left for the rest of the month.`,
        severity: "warning",
        weight: 80 + row.ratio,
      });
    }
  }

  // 2. Category swings against the previous month.
  if (previousTransactions.length > 0) {
    const previousByCategory = new Map<string, number>();
    for (const t of previousTransactions) {
      if (t.type !== "EXPENSE") continue;
      previousByCategory.set(t.categoryName, (previousByCategory.get(t.categoryName) ?? 0) + t.amount);
    }
    for (const slice of categoryBreakdown(transactions, 8)) {
      if (slice.name === "Other") continue;
      const previous = previousByCategory.get(slice.name);
      if (!previous || previous < 500) continue;
      const change = percentChange(slice.total, previous);
      if (change === null || Math.abs(change) < 15) continue;
      candidates.push({
        id: `category-change-${slice.name}`,
        headline: `${slice.name} spending is ${formatPercent(Math.abs(change))} ${change > 0 ? "higher" : "lower"} than last month.`,
        detail: `${formatCurrency(slice.total, currency)} this month vs ${formatCurrency(previous, currency)} last month.`,
        severity: change > 0 ? "warning" : "info",
        weight: 40 + Math.min(Math.abs(change), 200) / 10,
      });
    }
  }

  // 3. Average daily spend, once there is enough of the month to average over.
  const summary = summarize(transactions);
  const isOngoing = today.getMonth() + 1 === month && today.getFullYear() === year;
  const elapsedDays = isOngoing
    ? Math.min(today.getDate(), daysInMonth(month, year))
    : daysInMonth(month, year);
  if (summary.expenses > 0 && elapsedDays >= 5) {
    candidates.push({
      id: "avg-daily",
      headline: `Your average daily spending is ${formatCurrency(summary.expenses / elapsedDays, currency)}.`,
      detail: `${formatCurrency(summary.expenses, currency)} across ${elapsedDays} days.`,
      severity: "info",
      weight: 20,
    });
  }

  // 4. Savings direction, only with income recorded.
  if (summary.income > 0 && summary.savingsRate !== null) {
    if (summary.savings < 0) {
      candidates.push({
        id: "overspend",
        headline: `You've spent ${formatCurrency(Math.abs(summary.savings), currency)} more than you earned this month.`,
        severity: "critical",
        weight: 95,
      });
    } else {
      const previousSummary = summarize(previousTransactions);
      const change =
        previousSummary.savingsRate !== null
          ? summary.savingsRate - previousSummary.savingsRate
          : null;
      if (change !== null && Math.abs(change) >= 3) {
        candidates.push({
          id: "savings-rate-shift",
          headline: `Your savings rate is ${formatPercent(Math.abs(change), 1)} ${change > 0 ? "up" : "down"} on last month.`,
          detail: `${formatPercent(summary.savingsRate, 1)} this month vs ${formatPercent(previousSummary.savingsRate ?? 0, 1)}.`,
          severity: "info",
          weight: 30,
        });
      }
    }
  }

  return candidates
    .sort((a, b) => b.weight - a.weight)
    .slice(0, max)
    .map(({ weight: _weight, ...insight }) => insight);
}
