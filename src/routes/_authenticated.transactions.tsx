import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { LoadingRows } from "@/components/states/loading-state";
import { SearchInput } from "@/components/controls/search-input";
import { TransactionTable, type SortState } from "@/components/finance/transaction-table";
import type { TransactionView } from "@/components/finance/transaction-row";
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
import { useCategories, useDeleteTransaction, useTransactions } from "@/hooks/use-finance";
import { formatCurrency, monthLabel } from "@/lib/format";
import {
  DEFAULT_FILTERS,
  FilterBar,
  activeFilterCount,
  type Filters,
} from "@/features/transactions/filter-bar";
import {
  TransactionFormSheet,
  draftFrom,
  type TransactionDraft,
} from "@/features/transactions/transaction-form";

export const Route = createFileRoute("/_authenticated/transactions")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Transactions — SpendWise" },
      {
        name: "description",
        content: "Record, search, filter and edit every income and expense in one ledger.",
      },
      { property: "og:title", content: "Transactions — SpendWise" },
      {
        property: "og:description",
        content: "One ledger for income and expenses, with search, filters and quick entry.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { month, year } = useMonth();
  const currency = useCurrency();
  const query = useTransactions(month, year);
  const { data: categories = [] } = useCategories();
  const remove = useDeleteTransaction();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>({ field: "date", direction: "desc" });
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<TransactionDraft | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<TransactionView | null>(null);

  const transactions = useMemo(() => query.data ?? [], [query.data]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const rows = transactions.filter((transaction) => {
      if (filters.type !== "ALL" && transaction.type !== filters.type) return false;
      if (filters.categoryId !== "ALL" && transaction.category_id !== filters.categoryId)
        return false;
      if (filters.method !== "ALL" && transaction.payment_method !== filters.method) return false;
      if (!term) return true;
      return (
        transaction.description.toLowerCase().includes(term) ||
        transaction.categoryName.toLowerCase().includes(term)
      );
    });

    const factor = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      if (sort.field === "amount") return (a.amount - b.amount) * factor;
      if (sort.field === "category") return a.categoryName.localeCompare(b.categoryName) * factor;
      const byDate = a.date.localeCompare(b.date);
      return (byDate !== 0 ? byDate : a.created_at.localeCompare(b.created_at)) * factor;
    });
  }, [transactions, search, filters, sort]);

  const openAdd = () => {
    setDraft(undefined);
    setFormOpen(true);
  };

  const openEdit = (transaction: TransactionView) => {
    setDraft(draftFrom(transaction));
    setFormOpen(true);
  };

  const addAction = (
    <Button size="sm" onClick={openAdd}>
      + Add transaction
    </Button>
  );

  const filtered = search.trim() !== "" || activeFilterCount(filters) > 0;

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every income and expense, in one ledger."
        actions={addAction}
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search description or category"
          className="sm:w-72"
        />
        <FilterBar filters={filters} onChange={setFilters} categories={categories} />
      </div>

      {query.isError ? (
        <ErrorState
          title="Couldn't load your transactions"
          description="Your ledger didn't come through. Check your connection and try again."
          onRetry={() => void query.refetch()}
        />
      ) : query.isPending ? (
        <LoadingRows rows={8} />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description={`Add your first income or expense to start building your financial history.`}
          action={addAction}
        />
      ) : (
        <>
          <TransactionTable
            transactions={visible}
            currency={currency}
            onSelect={openEdit}
            onEdit={openEdit}
            onDelete={setPendingDelete}
            sort={sort}
            onSortChange={(field) =>
              setSort((prev) =>
                prev.field === field
                  ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
                  : { field, direction: field === "category" ? "asc" : "desc" },
              )
            }
            emptyTitle="Nothing matches those filters"
            emptyDescription="Try a different search term, category or payment method."
          />
          <p className="mt-3 text-xs text-muted-foreground">
            {visible.length} of {transactions.length} transaction
            {transactions.length === 1 ? "" : "s"} in {monthLabel(month, year)}
            {filtered ? " matching your filters" : ""}
          </p>
        </>
      )}

      <TransactionFormSheet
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
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `Delete "${pendingDelete.description || pendingDelete.categoryName}" for ${formatCurrency(
                    pendingDelete.amount,
                    currency,
                  )}? This can't be undone.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = pendingDelete;
                if (!target) return;
                remove.mutate(target.id, {
                  onSuccess: () => {
                    toast.success("Transaction deleted");
                    setPendingDelete(null);
                  },
                  onError: () => toast.error("Couldn't delete that transaction. Try again."),
                });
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
