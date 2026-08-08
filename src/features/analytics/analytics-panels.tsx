import { Link } from "@tanstack/react-router";
import { BudgetProgress } from "@/components/finance/budget-progress";
import { Panel } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import { Button } from "@/components/ui/button";
import type { BudgetRow } from "@/lib/finance/dashboard";
import type { CategoryTotal, Pattern } from "@/lib/finance/analytics";
import { formatCurrency, formatPercent } from "@/lib/format";

/** Ranked list of the categories driving spending. */
export function TopCategories({
  categories,
  currency,
  loading,
  limit = 5,
}: {
  categories: CategoryTotal[];
  currency: string;
  loading: boolean;
  limit?: number;
}) {
  return (
    <Panel>
      <h3 className="text-sm font-semibold tracking-tight">Top spending categories</h3>
      <p className="mt-0.5 mb-2 text-xs text-muted-foreground">
        Largest contributors to this month&apos;s expenses
      </p>
      {loading ? (
        <LoadingRows rows={4} />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No spending data yet"
          description="Add transactions to start seeing your spending patterns."
          compact
        />
      ) : (
        <ol className="mt-1">
          {categories.slice(0, limit).map((category, index) => (
            <li
              key={category.name}
              className="flex items-center gap-3 border-b border-border py-2.5 text-sm last:border-0"
            >
              <span className="w-4 shrink-0 tabular text-xs text-subtle-foreground">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{category.name}</span>
              <span className="tabular text-xs text-subtle-foreground">
                {formatPercent(category.share)}
              </span>
              <span className="tabular font-medium">
                {formatCurrency(category.total, currency)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

/** Budgeted vs actual for the selected month, reusing the shared budget rows. */
export function BudgetVsActual({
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
          <h3 className="text-sm font-semibold tracking-tight">Budget vs actual</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Budgeted, spent and what&apos;s left this month
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/budgets">Manage budgets</Link>
        </Button>
      </div>
      {loading ? (
        <LoadingRows rows={3} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No budgets for this month"
          description="Set a limit for a category to compare planned spending with actual."
          compact
          action={
            <Button asChild size="sm" variant="outline">
              <Link to="/budgets">Create a budget</Link>
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-border">
          {rows.map((row) => (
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

/** Factual, descriptive patterns — recommendations stay in Insights. */
export function SpendingPatterns({
  patterns,
  loading,
}: {
  patterns: Pattern[];
  loading: boolean;
}) {
  return (
    <Panel>
      <h3 className="text-sm font-semibold tracking-tight">Spending patterns</h3>
      <p className="mt-0.5 mb-2 text-xs text-muted-foreground">
        What the numbers describe about this month
      </p>
      {loading ? (
        <LoadingRows rows={4} />
      ) : patterns.length === 0 ? (
        <EmptyState
          title="No spending data yet"
          description="Add transactions to start seeing your spending patterns."
          compact
        />
      ) : (
        <dl className="mt-1">
          {patterns.map((pattern) => (
            <div key={pattern.id} className="border-b border-border py-2.5 last:border-0">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-xs text-muted-foreground">{pattern.label}</dt>
                <dd className="shrink-0 text-sm font-medium tabular">{pattern.value}</dd>
              </div>
              {pattern.detail ? (
                <p className="mt-0.5 text-xs text-subtle-foreground">{pattern.detail}</p>
              ) : null}
            </div>
          ))}
        </dl>
      )}
    </Panel>
  );
}
