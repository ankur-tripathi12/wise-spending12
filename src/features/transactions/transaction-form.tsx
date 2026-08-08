import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TypeToggle } from "@/components/controls/type-toggle";
import { InlineFieldError } from "@/components/states/error-state";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCategories, useSaveTransaction } from "@/hooks/use-finance";
import { PAYMENT_METHODS, type PaymentMethod, type TransactionType } from "@/lib/finance/types";
import type { TransactionView } from "@/components/finance/transaction-row";

export interface TransactionDraft {
  id?: string;
  type: TransactionType;
  amount: string;
  category_id: string;
  description: string;
  date: string;
  payment_method: PaymentMethod;
}

const todayISO = () => new Date().toISOString().slice(0, 10);

/** Default date: today when the selected month is the live one, else its 1st. */
function defaultDate(month: number, year: number): string {
  const now = new Date();
  if (now.getMonth() + 1 === month && now.getFullYear() === year) return todayISO();
  return `${year}-${String(month).padStart(2, "0")}-01`;
}

function emptyDraft(month: number, year: number): TransactionDraft {
  return {
    type: "EXPENSE",
    amount: "",
    category_id: "",
    description: "",
    date: defaultDate(month, year),
    payment_method: "CASH",
  };
}

export function draftFrom(transaction: TransactionView): TransactionDraft {
  return {
    id: transaction.id,
    type: transaction.type,
    amount: String(transaction.amount),
    category_id: transaction.category_id ?? "",
    description: transaction.description,
    date: transaction.date,
    payment_method: transaction.payment_method,
  };
}

type Errors = Partial<Record<"amount" | "category_id" | "date" | "payment_method", string>>;

function validate(draft: TransactionDraft): Errors {
  const errors: Errors = {};
  const amount = Number(draft.amount);
  if (!draft.amount.trim()) errors.amount = "Enter an amount.";
  else if (!Number.isFinite(amount)) errors.amount = "Amount must be a number.";
  else if (amount <= 0) errors.amount = "Amount must be greater than 0.";
  else if (Math.round(amount * 100) !== amount * 100)
    errors.amount = "Use at most two decimal places.";
  if (!draft.category_id) errors.category_id = "Choose a category.";
  if (!draft.date) errors.date = "Choose a date.";
  if (!draft.payment_method) errors.payment_method = "Choose a payment method.";
  return errors;
}

/**
 * One form for both creating and editing — the presence of `initial.id`
 * decides which mutation runs.
 */
export function TransactionFormSheet({
  open,
  onOpenChange,
  initial,
  month,
  year,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: TransactionDraft | undefined;
  month: number;
  year: number;
}) {
  const isMobile = useIsMobile();
  const { data: categories = [] } = useCategories();
  const save = useSaveTransaction();
  const [draft, setDraft] = useState<TransactionDraft>(() => initial ?? emptyDraft(month, year));
  const [errors, setErrors] = useState<Errors>({});
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(initial ?? emptyDraft(month, year));
    setErrors({});
    const id = window.setTimeout(() => amountRef.current?.focus(), 120);
    return () => window.clearTimeout(id);
  }, [open, initial, month, year]);

  const options = useMemo(
    () => categories.filter((category) => category.type === draft.type),
    [categories, draft.type],
  );

  const editing = Boolean(draft.id);

  const submit = () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    save.mutate(
      {
        ...(draft.id ? { id: draft.id } : {}),
        type: draft.type,
        amount: Number(draft.amount),
        category_id: draft.category_id,
        description: draft.description.trim(),
        date: draft.date,
        payment_method: draft.payment_method,
      },
      {
        onSuccess: () => {
          toast.success(editing ? "Transaction updated" : "Transaction added");
          onOpenChange(false);
        },
        onError: () => toast.error("Couldn't save that transaction. Try again."),
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="flex max-h-[92vh] w-full flex-col gap-0 overflow-y-auto p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:max-w-md sm:p-6"
      >
        <SheetHeader className="space-y-1 pb-4 text-left">
          <SheetTitle className="text-base">
            {editing ? "Edit transaction" : "Add transaction"}
          </SheetTitle>
          <SheetDescription className="text-xs">
            Amount, category and date are all it takes.
          </SheetDescription>
        </SheetHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          noValidate
        >
          <TypeToggle
            value={draft.type}
            onChange={(type) => setDraft((prev) => ({ ...prev, type, category_id: "" }))}
          />

          <div>
            <Label htmlFor="amount" className="text-xs text-muted-foreground">
              Amount
            </Label>
            <Input
              id="amount"
              ref={amountRef}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              value={draft.amount}
              onChange={(event) => {
                const next = event.target.value;
                if (next === "" || /^\d*(\.\d{0,2})?$/.test(next))
                  setDraft((prev) => ({ ...prev, amount: next }));
              }}
              className="mt-1 tabular"
              aria-invalid={Boolean(errors.amount)}
            />
            <InlineFieldError message={errors.amount} />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select
              value={draft.category_id}
              onValueChange={(category_id) => setDraft((prev) => ({ ...prev, category_id }))}
            >
              <SelectTrigger className="mt-1" aria-label="Category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {options.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <InlineFieldError message={errors.category_id} />
          </div>

          <div>
            <Label htmlFor="description" className="text-xs text-muted-foreground">
              Description <span className="text-subtle-foreground">(optional)</span>
            </Label>
            <Input
              id="description"
              value={draft.description}
              maxLength={120}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, description: event.target.value }))
              }
              placeholder="Groceries at the market"
              className="mt-1"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="date" className="text-xs text-muted-foreground">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={draft.date}
                onChange={(event) => setDraft((prev) => ({ ...prev, date: event.target.value }))}
                className="mt-1 tabular"
                aria-invalid={Boolean(errors.date)}
              />
              <InlineFieldError message={errors.date} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Payment method</Label>
              <Select
                value={draft.payment_method}
                onValueChange={(value) =>
                  setDraft((prev) => ({ ...prev, payment_method: value as PaymentMethod }))
                }
              >
                <SelectTrigger className="mt-1" aria-label="Payment method">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <InlineFieldError message={errors.payment_method} />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" size="sm" disabled={save.isPending} className="flex-1">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Add transaction"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
