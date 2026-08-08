import { ArrowDown, ArrowUp } from "lucide-react";
import {
  TransactionListItem,
  TransactionRow,
  type RowActions,
  type TransactionView,
} from "./transaction-row";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import type { ReactNode } from "react";

export type SortField = "date" | "amount" | "category";
export interface SortState {
  field: SortField;
  direction: "asc" | "desc";
}

interface Props extends RowActions {
  transactions: TransactionView[];
  currency: string;
  loading?: boolean;
  onSelect?: (transaction: TransactionView) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  sort?: SortState;
  onSortChange?: (field: SortField) => void;
}

const COLUMNS: { label: string; field?: SortField; hideOnMobile?: boolean }[] = [
  { label: "Date", field: "date" },
  { label: "Description" },
  { label: "Category", field: "category" },
  { label: "Method", hideOnMobile: true },
];

/** Desktop table + mobile list, driven by one dataset. */
export function TransactionTable({
  transactions,
  currency,
  loading,
  onSelect,
  onEdit,
  onDelete,
  emptyTitle = "No transactions yet",
  emptyDescription = "Add your first income or expense to start tracking.",
  emptyAction,
  sort,
  onSortChange,
}: Props) {
  if (loading) return <LoadingRows rows={6} />;

  if (transactions.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  const hasActions = Boolean(onEdit || onDelete);
  const actions: RowActions = {
    ...(onEdit ? { onEdit } : {}),
    ...(onDelete ? { onDelete } : {}),
  };

  const header = (label: string, field?: SortField) => {
    if (!field || !onSortChange) return label;
    const active = sort?.field === field;
    return (
      <button
        type="button"
        onClick={() => onSortChange(field)}
        className="inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-foreground"
        aria-label={`Sort by ${label.toLowerCase()}`}
      >
        {label}
        {active ? (
          sort?.direction === "asc" ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : null}
      </button>
    );
  };

  return (
    <>
      <div className="hidden sm:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-left">
              {COLUMNS.map((column) => (
                <th
                  key={column.label}
                  className={`pb-2 pr-4 text-xs font-medium uppercase tracking-wide text-subtle-foreground ${
                    column.hideOnMobile ? "hidden sm:table-cell" : ""
                  }`}
                >
                  {header(column.label, column.field)}
                </th>
              ))}
              <th className="pb-2 text-right text-xs font-medium uppercase tracking-wide text-subtle-foreground">
                {header("Amount", "amount")}
              </th>
              {hasActions ? <th className="pb-2 pl-3" aria-label="Actions" /> : null}
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                currency={currency}
                {...(onSelect ? { onSelect } : {})}
                {...actions}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="sm:hidden">
        {transactions.map((transaction) => (
          <TransactionListItem
            key={transaction.id}
            transaction={transaction}
            currency={currency}
            {...(onSelect ? { onSelect } : {})}
          />
        ))}
      </div>
    </>
  );
}
