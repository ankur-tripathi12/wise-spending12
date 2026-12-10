import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PageHeader, Panel, Section } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingRows } from "@/components/states/loading-state";
import { InsightItem } from "@/components/finance/insight-item";
import { StatBlock } from "@/components/finance/stat-block";
import { Button } from "@/components/ui/button";
import { useMonth } from "@/hooks/use-month";
import { useCurrency } from "@/hooks/use-profile";
import { useBudgets, useTransactions } from "@/hooks/use-finance";
import {
  buildInsights,
  percentChange,
  summarize,
  withinElapsedWindow,
} from "@/lib/finance/dashboard";
import { monthLabel, previousMonth } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/insights")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Insights — SpendWise" },
      {
        name: "description",
        content:
          "Month-over-month changes, budget alerts, unusual spending and spending forecasts.",
      },
      { property: "og:title", content: "Insights — SpendWise" },
      {
        property: "og:description",
        content: "Actionable financial insights derived from your transactions and budgets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InsightsPage,
});

function InsightsPage() {
  const { month, year } = useMonth();
  const previous = previousMonth(month, year);
  const currency = useCurrency();

  const current = useTransactions(month, year);
  const prior = useTransactions(previous.month, previous.year);
  const budgets = useBudgets(month, year);

  const transactions = useMemo(() => current.data ?? [], [current.data]);
  const previousTransactions = useMemo(() => prior.data ?? [], [prior.data]);

  // Stable for the lifetime of the view so memoised maths is not redone per render.
  const now = useMemo(() => new Date(), []);
  const daysInSelected = new Date(year, month, 0).getDate();
  const isOngoing = now.getMonth() + 1 === month && now.getFullYear() === year;
  const elapsedDays = isOngoing ? Math.min(now.getDate(), daysInSelected) : daysInSelected;
  const windowLabel = isOngoing
    ? `${monthLabel(month, year)} 1\u2013${elapsedDays} vs ${monthLabel(previous.month, previous.year)} 1\u2013${elapsedDays}`
    : `${monthLabel(month, year)} vs ${monthLabel(previous.month, previous.year)}`;

  const view = useMemo(() => {
    const summary = summarize(transactions);
    const comparable = summarize(withinElapsedWindow(previousTransactions, month, year, now));
    const currentComparable = summarize(withinElapsedWindow(transactions, month, year, now));
    return {
      summary,
      comparable,
      currentComparable,
      insights: buildInsights({
        transactions,
        previousTransactions,
        budgets: budgets.data ?? [],
        currency,
        month,
        year,
        max: 8,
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

  const loading = current.isPending || prior.isPending || budgets.isPending;
  const failed = current.isError || prior.isError || budgets.isError;

  const retry = () => {
    void current.refetch();
    void prior.refetch();
    void budgets.refetch();
  };

  return (
    <>
      <PageHeader
        title="Insights"
        description="What changed, and what needs attention."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/analytics">Open analytics</Link>
          </Button>
        }
      />

      {failed ? (
        <ErrorState
          title="Couldn't load your insights"
          description="Your data didn't come through. Check your connection and try again."
          onRetry={retry}
        />
      ) : loading ? (
        <Panel>
          <LoadingRows rows={5} />
        </Panel>
      ) : (
        <>
          <Section>
            <Panel>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatBlock
                  label="Expenses"
                  value={view.currentComparable.expenses}
                  currency={currency}
                  delta={percentChange(view.currentComparable.expenses, view.comparable.expenses)}
                  deltaGoodWhen="down"
                  hint={isOngoing ? `first ${elapsedDays} days` : "full month"}
                />
                <StatBlock
                  label="Savings"
                  value={view.currentComparable.savings}
                  currency={currency}
                  tone={view.currentComparable.savings < 0 ? "negative" : "neutral"}
                  hint={windowLabel}
                />
                <StatBlock
                  label="Savings rate"
                  value={view.currentComparable.savingsRate}
                  currency={currency}
                  format="percent"
                  hint={
                    view.comparable.savingsRate === null
                      ? "no comparison available"
                      : `${view.comparable.savingsRate.toFixed(1)}% last month`
                  }
                />
              </div>
            </Panel>
          </Section>

          <Section
            title="What stands out"
            description={`Derived from your recorded activity — ${windowLabel}.`}
          >
            <Panel>
              {view.insights.length === 0 ? (
                <EmptyState
                  title="Nothing stands out this month"
                  description="Insights appear once there is enough recorded activity to compare against, or a budget starts running close to its limit."
                  compact
                  action={
                    <Button asChild size="sm">
                      <Link to="/transactions">Add a transaction</Link>
                    </Button>
                  }
                />
              ) : (
                <div>
                  {view.insights.map((insight) => (
                    <InsightItem
                      key={insight.id}
                      headline={insight.headline}
                      severity={insight.severity}
                      {...(insight.detail ? { detail: insight.detail } : {})}
                    />
                  ))}
                </div>
              )}
            </Panel>
          </Section>
        </>
      )}
    </>
  );
}
