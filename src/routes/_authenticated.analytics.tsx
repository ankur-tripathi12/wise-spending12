import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, Section } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { TransactionTable } from "@/components/finance/transaction-table";
import { Button } from "@/components/ui/button";
import { useMonth } from "@/hooks/use-month";
import { useCurrency } from "@/hooks/use-profile";
import { useBudgets, useMonthlyHistory, useTransactions } from "@/hooks/use-finance";
import {
  budgetRows,
  categoryBreakdown,
  spendProgression,
  summarize,
  withinElapsedWindow,
} from "@/lib/finance/dashboard";
import { categoryTotals, largestExpenses, spendingPatterns } from "@/lib/finance/analytics";
import { monthLabel, previousMonth } from "@/lib/format";
import { FinancialSummary } from "@/features/dashboard/financial-summary";
import { SpendingTrend } from "@/features/dashboard/spending-trend";
import { CategoryBreakdown } from "@/features/dashboard/category-breakdown";
import { IncomeVsExpense, MonthlySpending } from "@/features/analytics/history-charts";
import {
  BudgetVsActual,
  SpendingPatterns,
  TopCategories,
} from "@/features/analytics/analytics-panels";
import { AnalyticsSkeleton } from "@/features/analytics/analytics-skeleton";

export const Route = createFileRoute("/_authenticated/analytics")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { title: "Analytics — SpendWise" },
      {
        name: "description",
        content: "Category analysis, monthly trends and income versus expense comparisons.",
      },
      { property: "og:title", content: "Analytics — SpendWise" },
      {
        property: "og:description",
        content: "Understand spending patterns with category, trend and income-vs-expense views.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { month, year } = useMonth();
  const previous = previousMonth(month, year);
  const currency = useCurrency();

  const current = useTransactions(month, year);
  const prior = useTransactions(previous.month, previous.year);
  const budgets = useBudgets(month, year);
  const history = useMonthlyHistory(month, year, 6);

  const transactions = useMemo(() => current.data ?? [], [current.data]);
  const previousTransactions = useMemo(() => prior.data ?? [], [prior.data]);

  // A partial month is only ever compared with the same elapsed days of the
  // previous month, exactly as the dashboard does.
  // Stable for the lifetime of the view so memoised maths is not redone per render.
  const now = useMemo(() => new Date(), []);
  const daysInSelected = new Date(year, month, 0).getDate();
  const isOngoing = now.getMonth() + 1 === month && now.getFullYear() === year;
  const elapsedDays = isOngoing ? Math.min(now.getDate(), daysInSelected) : daysInSelected;
  const comparisonLabel = isOngoing
    ? `${monthLabel(previous.month, previous.year)} 1\u2013${elapsedDays}`
    : monthLabel(previous.month, previous.year);

  const view = useMemo(
    () => ({
      summary: summarize(transactions),
      previousSummary: summarize(withinElapsedWindow(previousTransactions, month, year, now)),
      comparableSummary: summarize(withinElapsedWindow(transactions, month, year, now)),
      points: spendProgression(transactions, previousTransactions, month, year),
      slices: categoryBreakdown(transactions, 6),
      categories: categoryTotals(transactions),
      budgets: budgetRows(budgets.data ?? [], transactions),
      patterns: spendingPatterns({ transactions, currency, month, year }),
      largest: largestExpenses(transactions, 5),
    }),
    [
      transactions,
      previousTransactions,
      budgets.data,
      currency,
      month,
      year,
      isOngoing,
      elapsedDays,
      now,
    ],
  );

  const loading = current.isPending || prior.isPending;
  const failed = current.isError || prior.isError || budgets.isError || history.isError;
  const retry = () => {
    void current.refetch();
    void prior.refetch();
    void budgets.refetch();
    void history.refetch();
  };

  return (
    <>
      <PageHeader
        title="Analytics"
        description="See the patterns behind your spending."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/transactions">View transactions</Link>
          </Button>
        }
      />

      {failed ? (
        <ErrorState
          title="Couldn't load your analytics"
          description="Your data didn't come through. Check your connection and try again."
          onRetry={retry}
        />
      ) : loading ? (
        <AnalyticsSkeleton />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No spending data yet"
          description={`Add transactions for ${monthLabel(month, year)} to start seeing your spending patterns.`}
          action={
            <Button asChild size="sm">
              <Link to="/transactions">Add transaction</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Section>
            <FinancialSummary
              summary={view.summary}
              previous={view.previousSummary}
              comparable={view.comparableSummary}
              currency={currency}
              previousMonth={previous}
              comparisonLabel={comparisonLabel}
            />
          </Section>

          <Section>
            <div className="grid gap-4 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <SpendingTrend
                  points={view.points}
                  currency={currency}
                  loading={false}
                  selected={{ month, year }}
                  previous={previous}
                  hasPrevious={previousTransactions.length > 0}
                />
              </div>
              <div className="lg:col-span-2">
                <CategoryBreakdown slices={view.slices} currency={currency} loading={false} />
              </div>
            </div>
          </Section>

          <Section>
            <div className="grid gap-4 lg:grid-cols-2">
              <IncomeVsExpense
                months={history.data ?? []}
                currency={currency}
                loading={history.isPending}
              />
              <MonthlySpending
                months={history.data ?? []}
                currency={currency}
                loading={history.isPending}
              />
            </div>
          </Section>

          <Section>
            <div className="grid gap-4 lg:grid-cols-2">
              <BudgetVsActual rows={view.budgets} currency={currency} loading={budgets.isPending} />
              <TopCategories categories={view.categories} currency={currency} loading={false} />
            </div>
          </Section>

          <Section>
            <SpendingPatterns patterns={view.patterns} loading={false} />
          </Section>

          <Section
            title="Largest transactions"
            description={`Biggest expenses in ${monthLabel(month, year)}`}
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/transactions">View all transactions</Link>
              </Button>
            }
          >
            <TransactionTable
              transactions={view.largest}
              currency={currency}
              emptyTitle="No expenses recorded"
              emptyDescription="Add an expense to see your largest transactions here."
            />
          </Section>
        </>
      )}
    </>
  );
}
