import { AmountText } from "./amount-text";
import { CategoryBadge } from "./category-badge";
import { formatDate } from "@/lib/format";
import type { PaymentMethod, Transaction } from "@/lib/finance/types";
import { PAYMENT_METHODS } from "@/lib/finance/types";
import { cn } from "@/lib/utils";

export interface TransactionView extends Transaction {
  categoryName: string;
}

const methodLabel = (method: PaymentMethod) =>
  PAYMENT_METHODS.find((m) => m.value === method)?.label ?? "Other";

/** Desktop table row. */
export function TransactionRow({
  transaction,
  currency,
  onSelect,
}: {
  transaction: TransactionView;
  currency: string;
  onSelect?: (transaction: TransactionView) => void;
}) {
  const signed = transaction.type === "INCOME" ? transaction.amount : -transaction.amount;

  return (
    <tr
      onClick={onSelect ? () => onSelect(transaction) : undefined}
      className={cn(
        "border-b border-border last:border-0",
        onSelect && "cursor-pointer transition-colors hover:bg-elevated",
      )}
    >
      <td className="whitespace-nowrap py-3 pr-4 text-sm tabular text-muted-foreground">
        {formatDate(transaction.date)}
      </td>
      <td className="py-3 pr-4 text-sm">
        {transaction.description || <span className="text-subtle-foreground">No description</span>}
      </td>
      <td className="py-3 pr-4">
        <CategoryBadge name={transaction.categoryName} />
      </td>
      <td className="hidden py-3 pr-4 text-xs text-muted-foreground sm:table-cell">
        {methodLabel(transaction.payment_method)}
      </td>
      <td className="py-3 text-right text-sm font-medium">
        <AmountText value={signed} currency={currency} signed decimals />
      </td>
    </tr>
  );
}

/** Mobile list item — same data, layout tuned for narrow screens. */
export function TransactionListItem({
  transaction,
  currency,
  onSelect,
}: {
  transaction: TransactionView;
  currency: string;
  onSelect?: (transaction: TransactionView) => void;
}) {
  const signed = transaction.type === "INCOME" ? transaction.amount : -transaction.amount;

  return (
    <button
      type="button"
      onClick={onSelect ? () => onSelect(transaction) : undefined}
      className="flex w-full items-center justify-between gap-3 border-b border-border py-3 text-left last:border-0"
    >
      <div className="min-w-0">
        <p className="truncate text-sm">
          {transaction.description || transaction.categoryName}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="tabular">{formatDate(transaction.date)}</span>
          <span className="text-subtle-foreground">·</span>
          <span className="truncate">{transaction.categoryName}</span>
        </p>
      </div>
      <AmountText value={signed} currency={currency} signed className="text-sm font-medium" />
    </button>
  );
}
