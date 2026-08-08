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
import { InlineFieldError } from "@/components/states/error-state";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DuplicateBudgetError,
  useCategories,
  useSaveBudget,
  type BudgetView,
} from "@/hooks/use-finance";
import { MONTH_NAMES, monthLabel } from "@/lib/format";

export interface BudgetDraft {
  id?: string;
  category_id: string;
  amount: string;
  month: number;
  year: number;
}

export function emptyBudgetDraft(month: number, year: number, categoryId = ""): BudgetDraft {
  return { category_id: categoryId, amount: "", month, year };
}

export function budgetDraftFrom(budget: BudgetView): BudgetDraft {
  return {
    id: budget.id,
    category_id: budget.category_id,
    amount: String(budget.amount),
    month: budget.month,
    year: budget.year,
  };
}

type Errors = Partial<Record<"amount" | "category_id", string>>;

function validate(draft: BudgetDraft): Errors {
  const errors: Errors = {};
  const amount = Number(draft.amount);
  if (!draft.category_id) errors.category_id = "Choose a category.";
  if (!draft.amount.trim()) errors.amount = "Enter an amount.";
  else if (!Number.isFinite(amount)) errors.amount = "Amount must be a number.";
  else if (amount <= 0) errors.amount = "Amount must be greater than 0.";
  else if (Math.round(amount * 100) !== amount * 100)
    errors.amount = "Use at most two decimal places.";
  return errors;
}

/** One form for both creating and editing — `initial.id` decides the mutation. */
export function BudgetFormSheet({
  open,
  onOpenChange,
  initial,
  month,
  year,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: BudgetDraft | undefined;
  month: number;
  year: number;
}) {
  const isMobile = useIsMobile();
  const { data: categories = [] } = useCategories();
  const save = useSaveBudget();
  const [draft, setDraft] = useState<BudgetDraft>(() => initial ?? emptyBudgetDraft(month, year));
  const [errors, setErrors] = useState<Errors>({});
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(initial ?? emptyBudgetDraft(month, year));
    setErrors({});
    const id = window.setTimeout(() => amountRef.current?.focus(), 120);
    return () => window.clearTimeout(id);
  }, [open, initial, month, year]);

  // Budgets only ever apply to spending, so income categories are never offered.
  const options = useMemo(
    () => categories.filter((category) => category.type === "EXPENSE"),
    [categories],
  );

  const editing = Boolean(draft.id);
  const years = useMemo(() => {
    const base = new Date().getFullYear();
    return [base - 1, base, base + 1];
  }, []);

  const submit = () => {
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const categoryName =
      options.find((category) => category.id === draft.category_id)?.name ?? "this category";
    save.mutate(
      {
        ...(draft.id ? { id: draft.id } : {}),
        category_id: draft.category_id,
        amount: Number(draft.amount),
        month: draft.month,
        year: draft.year,
      },
      {
        onSuccess: () => {
          toast.success(editing ? "Budget updated" : "Budget created");
          onOpenChange(false);
        },
        onError: (error) => {
          if (error instanceof DuplicateBudgetError) {
            const message = `A budget already exists for ${categoryName} in ${monthLabel(draft.month, draft.year)}.`;
            setErrors({ category_id: message });
            toast.error(message);
            return;
          }
          toast.error("Couldn't save that budget. Try again.");
        },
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
          <SheetTitle className="text-base">{editing ? "Edit budget" : "Create budget"}</SheetTitle>
          <SheetDescription className="text-xs">
            A monthly spending limit for one expense category.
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
          <div>
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select
              value={draft.category_id}
              onValueChange={(category_id) => setDraft((prev) => ({ ...prev, category_id }))}
            >
              <SelectTrigger className="mt-1" aria-label="Category">
                <SelectValue placeholder="Select an expense category" />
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
            <Label htmlFor="budget-amount" className="text-xs text-muted-foreground">
              Amount
            </Label>
            <Input
              id="budget-amount"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-xs text-muted-foreground">Month</Label>
              <Select
                value={String(draft.month)}
                onValueChange={(value) =>
                  setDraft((prev) => ({ ...prev, month: Number(value) }))
                }
              >
                <SelectTrigger className="mt-1" aria-label="Month">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTH_NAMES.map((name, index) => (
                    <SelectItem key={name} value={String(index + 1)}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Year</Label>
              <Select
                value={String(draft.year)}
                onValueChange={(value) => setDraft((prev) => ({ ...prev, year: Number(value) }))}
              >
                <SelectTrigger className="mt-1" aria-label="Year">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((value) => (
                    <SelectItem key={value} value={String(value)}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" size="sm" disabled={save.isPending} className="flex-1">
              {save.isPending ? "Saving…" : editing ? "Save changes" : "Create budget"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
