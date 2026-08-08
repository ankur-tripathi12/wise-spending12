import { Link } from "@tanstack/react-router";
import { BudgetProgress } from "@/components/finance/budget-progress";
import { InsightItem } from "@/components/finance/insight-item";
import { Panel } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import { Button } from "@/components/ui/button";
import type { BudgetRow, Insight } from "@/lib/finance/dashboard";

export function BudgetStatus({
  rows,
  currency,
  loading,
}: {
  rows: BudgetRow[];
  currency: string;
  loading: boolean;
}) {
  return (
    <Panel>
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Budget status</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Categories you set a limit for this month
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/budgets">View all budgets</Link>
        </Button>
      </div>

      {loading ? (
        <LoadingRows rows={3} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No budgets set"
          description="Create a budget to start tracking your spending limits."
          compact
          action={
            <Button asChild size="sm">
              <Link to="/budgets">Create a budget</Link>
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border">
          {rows.slice(0, 5).map((row) => (
            <BudgetProgress
              key={row.id}
              label={row.label}
              spent={row.spent}
              limit={row.limit}
              currency={currency}
            />
          ))}
        </div>
      )}
    </Panel>
  );
}

export function ImportantInsights({
  insights,
  loading,
}: {
  insights: Insight[];
  loading: boolean;
}) {
  return (
    <Panel>
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-tight">Worth your attention</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Derived from this month's recorded activity
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/insights">All insights</Link>
        </Button>
      </div>

      {loading ? (
        <LoadingRows rows={3} />
      ) : insights.length === 0 ? (
        <EmptyState
          title="Nothing stands out yet"
          description="Once there's a few weeks of activity, comparisons and budget warnings appear here."
          compact
        />
      ) : (
        <div>
          {insights.map((insight) => (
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
  );
}
