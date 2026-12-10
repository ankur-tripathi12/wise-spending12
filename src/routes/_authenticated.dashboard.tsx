import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, Section } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { TransactionTable } from "@/components/finance/transaction-table";
import { Button } from "@/components/ui/button";
import { useMonth } from "@/hooks/use-month";
import { useCurrency, useProfile } from "@/hooks/use-profile";
import { useBudgets, useTransactions } from "@/hooks/use-finance";
import {
  budgetRows,
  buildInsights,
  categoryBreakdown,
  spendProgression,
  summarize,
  withinElapsedWindow,
} from "@/lib/finance/dashboard";
import { monthLabel, previousMonth } from "@/lib/format";
import { FinancialSummary } from "@/features/dashboard/financial-summary";
import { SpendingTrend } from "@/features/dashboard/spending-trend";
import { CategoryBreakdown } from "@/features/dashboard/category-breakdown";
import { BudgetStatus, ImportantInsights } from "@/features/dashboard/budget-and-insights";
import { DashboardSkeleton } from "@/features/dashboard/dashboard-skeleton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { title: "Dashboard — SpendWise" },
      {
        name: "description",
        content:
          "See income, expenses, savings, budget status and the insights that matter for the month.",
      },
      { property: "og:title", content: "Dashboard — SpendWise" },
      {
        property: "og:description",
        content: "Your monthly financial overview: income, expenses, savings and budget health.",
      },
    ],
  }),
  component: DashboardPage,
});

function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const { month, year } = useMonth();
  const previous = previousMonth(month, year);
  const currency = useCurrency();
  const { data: profile } = useProfile();

  const current = useTransactions(month, year);
  const prior = useTransactions(previous.month, previous.year);
  const budgets = useBudgets(month, year);

  const transactions = useMemo(() => current.data ?? [], [current.data]);
  const previousTransactions = useMemo(() => prior.data ?? [], [prior.data]);

  // A partial current month must only ever be compared with the same elapsed
  // days of the previous month.
  // Stable for the lifetime of the view so memoised maths is not redone per render.
  const now = useMemo(() => new Date(), []);
  const daysInSelected = new Date(year, month, 0).getDate();
  const isOngoing = now.getMonth() + 1 === month && now.getFullYear() === year;
  const elapsedDays = isOngoing ? Math.min(now.getDate(), daysInSelected) : daysInSelected;
  const comparisonLabel = isOngoing
    ? `${monthLabel(previous.month, previous.year)} 1\u2013${elapsedDays}`
    : monthLabel(previous.month, previous.year);

  const view = useMemo(() => {
    const summary = summarize(transactions);
    return {
      summary,
      previousSummary: summarize(withinElapsedWindow(previousTransactions, month, year, now)),
      comparableSummary: summarize(withinElapsedWindow(transactions, month, year, now)),
      points: spendProgression(transactions, previousTransactions, month, year),
      slices: categoryBreakdown(transactions),
      budgets: budgetRows(budgets.data ?? [], transactions),
      insights: buildInsights({
        transactions,
        previousTransactions,
        budgets: budgets.data ?? [],
        currency,
        month,
        year,
        max: 4,
      }),
    };
  }, [
    transactions,
    previousTransactions,
    budgets.data,
    currency,
    month,
    year,
    isOngoing,
    elapsedDays,
    now,
  ]);

  const firstName = (profile?.name ?? "").trim().split(" ")[0];
  const loading = current.isPending || prior.isPending;
  const failed = current.isError || prior.isError || budgets.isError;

  const addAction = (
    <Button asChild size="sm">
      <Link to="/transactions">+ Add transaction</Link>
    </Button>
  );

  return (
    <>
      <PageHeader
        title={firstName ? `${greeting()}, ${firstName}` : greeting()}
        description={`Here's how your money is looking in ${monthLabel(month, year)}.`}
        actions={
          <>
            {addAction}
            <Button asChild variant="outline" size="sm">
              <Link to="/transactions">View transactions</Link>
            </Button>
          </>
        }
      />

      {failed ? (
        <ErrorState
          title="Couldn't load your dashboard"
          description="Your data didn't come through. Check your connection and try again."
          onRetry={() => {
            void current.refetch();
            void prior.refetch();
            void budgets.refetch();
          }}
        />
      ) : loading ? (
        <DashboardSkeleton />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description={`Add your first income or expense for ${monthLabel(month, year)} to start understanding your spending.`}
          action={addAction}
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
            <div className="grid gap-4 lg:grid-cols-2">
              <SpendingTrend
                points={view.points}
                currency={currency}
                loading={false}
                selected={{ month, year }}
                previous={previous}
                hasPrevious={previousTransactions.length > 0}
              />
              <CategoryBreakdown slices={view.slices} currency={currency} loading={false} />
            </div>
          </Section>

          <Section>
            <div className="grid gap-4 lg:grid-cols-2">
              <BudgetStatus rows={view.budgets} currency={currency} loading={budgets.isPending} />
              <ImportantInsights insights={view.insights} loading={false} />
            </div>
          </Section>

          <Section
            title="Recent transactions"
            description={`Latest activity in ${monthLabel(month, year)}`}
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/transactions">View all transactions</Link>
              </Button>
            }
          >
            <TransactionTable
              transactions={transactions.slice(0, 6)}
              currency={currency}
              emptyAction={addAction}
            />
          </Section>
        </>
      )}
    </>
  );
}
