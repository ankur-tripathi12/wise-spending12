import { TransactionListItem, TransactionRow, type TransactionView } from "./transaction-row";
import { EmptyState } from "@/components/states/empty-state";
import { LoadingRows } from "@/components/states/loading-state";
import type { ReactNode } from "react";

interface Props {
  transactions: TransactionView[];
  currency: string;
  loading?: boolean;
  onSelect?: (transaction: TransactionView) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

/** Desktop table + mobile list, driven by one dataset. */
export function TransactionTable({
  transactions,
  currency,
  loading,
  onSelect,
  emptyTitle = "No transactions yet",
  emptyDescription = "Add your first income or expense to start tracking.",
  emptyAction,
}: Props) {
  if (loading) return <LoadingRows rows={6} />;

  if (transactions.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  return (
    <>
      <div className="hidden sm:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-left">
              {["Date", "Description", "Category", "Method"].map((heading, index) => (
                <th
                  key={heading}
                  className={`pb-2 pr-4 text-xs font-medium uppercase tracking-wide text-subtle-foreground ${
                    index === 3 ? "hidden sm:table-cell" : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
              <th className="pb-2 text-right text-xs font-medium uppercase tracking-wide text-subtle-foreground">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                currency={currency}
                {...(onSelect ? { onSelect } : {})}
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
