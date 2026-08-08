import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel, Section } from "@/components/layout/page-header";
import { BudgetProgress } from "@/components/finance/budget-progress";
import { StatBlock } from "@/components/finance/stat-block";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingRows, LoadingStats } from "@/components/states/loading-state";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMonth } from "@/hooks/use-month";
import { useCurrency } from "@/hooks/use-profile";
import {
  useBudgets,
  useCategories,
  useDeleteBudget,
  useTransactions,
  type BudgetView,
} from "@/hooks/use-finance";
import { budgetRows } from "@/lib/finance/dashboard";
import { formatCurrency, monthLabel } from "@/lib/format";
import {
  BudgetFormSheet,
  budgetDraftFrom,
  emptyBudgetDraft,
  type BudgetDraft,
} from "@/features/budgets/budget-form";

export const Route = createFileRoute("/_authenticated/budgets")({
  head: () => ({
    meta: [
      { title: "Budgets — SpendWise" },
      {
        name: "description",
        content: "Set monthly category budgets and track performance and warnings.",
      },
      { property: "og:title", content: "Budgets — SpendWise" },
      {
        property: "og:description",
        content: "Monthly category budgets with utilisation tracking and early warnings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BudgetsPage,
});

function BudgetsPage() {
  const { month, year } = useMonth();
  const currency = useCurrency();
  const budgetsQuery = useBudgets(month, year);
  const transactionsQuery = useTransactions(month, year);
  const { data: categories = [] } = useCategories();
  const remove = useDeleteBudget();

  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<BudgetDraft | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<BudgetView | null>(null);

  const budgets = budgetsQuery.data ?? [];
  const transactions = transactionsQuery.data ?? [];

  // Spending against budgets reuses the shared, deterministic budget maths.
  const rows = useMemo(() => budgetRows(budgets, transactions), [budgets, transactions]);
  const byId = useMemo(
    () => new Map(budgets.map((budget) => [budget.id, budget])),
    [budgets],
  );

  const totals = useMemo(() => {
    const totalBudget = rows.reduce((sum, row) => sum + row.limit, 0);
    const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);
    return {
      totalBudget,
      totalSpent,
      remaining: totalBudget - totalSpent,
      utilisation: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : null,
    };
  }, [rows]);

  const unbudgeted = useMemo(() => {
    const budgeted = new Set(budgets.map((budget) => budget.category_id));
    return categories.filter(
      (category) => category.type === "EXPENSE" && !budgeted.has(category.id),
    );
  }, [categories, budgets]);

  const openCreate = (categoryId?: string) => {
    setDraft(emptyBudgetDraft(month, year, categoryId ?? ""));
    setFormOpen(true);
  };

  const openEdit = (budget: BudgetView) => {
    setDraft(budgetDraftFrom(budget));
    setFormOpen(true);
  };

  const loading = budgetsQuery.isPending || transactionsQuery.isPending;
  const failed = budgetsQuery.isError || transactionsQuery.isError;

  const createAction = (
    <Button size="sm" onClick={() => openCreate()}>
      + Create budget
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Set spending limits and see how you're tracking."
        actions={createAction}
      />

      {failed ? (
        <ErrorState
          description="We couldn't load your budgets for this month."
          onRetry={() => {
            void budgetsQuery.refetch();
            void transactionsQuery.refetch();
          }}
        />
      ) : loading ? (
        <>
          <LoadingStats count={4} />
          <div className="mt-8">
            <LoadingRows rows={5} />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 border-b border-border pb-6 sm:gap-6 lg:grid-cols-4">
            <StatBlock
              label="Total budget"
              value={totals.totalBudget}
              currency={currency}
              hint={monthLabel(month, year)}
            />
            <StatBlock label="Spent" value={totals.totalSpent} currency={currency} />
            <StatBlock
              label={totals.remaining < 0 ? "Over budget" : "Remaining"}
              value={totals.totalBudget > 0 ? Math.abs(totals.remaining) : null}
              currency={currency}
              tone={totals.remaining < 0 ? "negative" : "neutral"}
            />
            <StatBlock
              label="Utilisation"
              value={totals.utilisation}
              format="percent"
              currency={currency}
              {...(totals.utilisation === null ? { hint: "No budgets set" } : {})}
            />
          </div>

          <Section
            className="mt-8"
            title="This month's budgets"
            description="Categories needing attention come first."
          >
            {rows.length === 0 ? (
              <EmptyState
                title="No budgets yet"
                description="Set a spending limit for a category to start tracking how you're doing."
                compact
                action={
                  <Button size="sm" onClick={() => openCreate()}>
                    + Create budget
                  </Button>
                }
              />
            ) : (
              <Panel padded={false} className="divide-y divide-border px-4 sm:px-5">
                {rows.map((row) => {
                  const budget = byId.get(row.id);
                  return (
                    <BudgetProgress
                      key={row.id}
                      label={row.label}
                      spent={row.spent}
                      limit={row.limit}
                      currency={currency}
                      actions={
                        budget ? (
                          <div className="flex items-center">
                            <button
                              type="button"
                              aria-label={`Edit ${row.label} budget`}
                              onClick={() => openEdit(budget)}
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <Pencil className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${row.label} budget`}
                              onClick={() => setPendingDelete(budget)}
                              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-negative"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ) : null
                      }
                    />
                  );
                })}
              </Panel>
            )}
          </Section>

          {unbudgeted.length > 0 ? (
            <Section
              title="Categories without a budget"
              description="Set a limit to start tracking these."
            >
              <Panel padded={false} className="divide-y divide-border px-4 sm:px-5">
                {unbudgeted.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="truncate text-sm">{category.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openCreate(category.id)}
                    >
                      Set budget
                    </Button>
                  </div>
                ))}
              </Panel>
            </Section>
          ) : null}
        </>
      )}

      <BudgetFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={draft}
        month={month}
        year={year}
      />

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this budget?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `Delete your ${formatCurrency(pendingDelete.amount, currency)} ${pendingDelete.categoryName} budget for ${monthLabel(pendingDelete.month, pendingDelete.year)}?`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = pendingDelete;
                if (!target) return;
                remove.mutate(target.id, {
                  onSuccess: () => toast.success("Budget deleted"),
                  onError: () => toast.error("Couldn't delete that budget. Try again."),
                });
                setPendingDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
